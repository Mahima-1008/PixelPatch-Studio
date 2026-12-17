import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import request from 'supertest';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { UPLOADS_ROOT } from '../src/middleware/uploadMiddleware.js';

function createValidPngBuffer(w = 16, h = 16) {
  const raw = Buffer.alloc(h * (1 + w * 4), 255);
  for (let y = 0; y < h; y += 1) raw[y * (1 + w * 4)] = 0;

  const crc32 = (buf) => {
    let c = -1;
    for (const b of buf) {
      c ^= b;
      for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ -1) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

describe('PixelPatch Studio API & MongoDB Integration', () => {
  let createdProjectId = null;
  let originalAssetUrl = null;
  let exportedAssetUrl = null;

  before(async () => {
    await connectDatabase();
  });

  after(async () => {
    if (createdProjectId) {
      await request(app).delete(`/api/projects/${createdProjectId}`);
    }
    await disconnectDatabase();
  });

  it('GET /api/health returns ok and database connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.dbConnected, true);
  });

  it('POST /api/uploads/original rejects non-image files', async () => {
    const res = await request(app)
      .post('/api/uploads/original')
      .attach('image', Buffer.from('not an image'), {
        filename: 'bad.txt',
        contentType: 'text/plain',
      });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('POST /api/uploads/original stores a valid PNG', async () => {
    const res = await request(app)
      .post('/api/uploads/original')
      .attach('image', createValidPngBuffer(), {
        filename: 'poster.png',
        contentType: 'image/png',
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.url.startsWith('/uploads/originals/'));
    originalAssetUrl = res.body.data.url;
  });

  it('POST /api/projects validates required fields', async () => {
    const res = await request(app).post('/api/projects').send({ name: 'Missing Image' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('POST /api/projects creates a project in MongoDB', async () => {
    const res = await request(app).post('/api/projects').send({
      name: 'QA Test Poster',
      originalImageUrl: originalAssetUrl,
      imageWidth: 800,
      imageHeight: 600,
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data._id);
    createdProjectId = res.body.data._id;
  });

  it('PUT /api/projects/:id persists OCR results and editState', async () => {
    const res = await request(app)
      .put(`/api/projects/${createdProjectId}`)
      .send({
        status: 'edited',
        ocrResults: [
          {
            id: 'ocr-region-0',
            originalText: 'SALE',
            correctedText: 'DEAL',
            confidence: 96,
            bbox: {
              x: 20,
              y: 30,
              width: 120,
              height: 40,
              normX: 0.025,
              normY: 0.05,
              normWidth: 0.15,
              normHeight: 0.066,
            },
          },
        ],
        editState: {
          regionEdits: {
            'ocr-region-0': {
              replacement: { enabled: true, text: 'DEAL', fontSize: 36, color: '#111111' },
              cleanup: { mode: 'solid', padding: 4 },
            },
          },
          cleanupStrokes: [
            {
              id: 'stroke-1',
              points: [{ normX: 0.1, normY: 0.1 }],
              normSize: 0.02,
              color: '#ffffff',
              opacity: 1,
            },
          ],
        },
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.ocrResults.length, 1);
    assert.equal(res.body.data.editState.regionEdits['ocr-region-0'].replacement.text, 'DEAL');
  });

  it('POST /api/projects/:id/export stores exported PNG separately', async () => {
    const res = await request(app)
      .post(`/api/projects/${createdProjectId}/export`)
      .attach('image', createValidPngBuffer(32, 32), {
        filename: 'qa-edited.png',
        contentType: 'image/png',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'exported');
    assert.ok(res.body.data.exportedImageUrl.startsWith('/uploads/exports/'));
    assert.equal(res.body.data.originalImageUrl, originalAssetUrl);
    exportedAssetUrl = res.body.data.exportedImageUrl;
  });

  it('GET /api/projects/:id restores full project state and rejects invalid ObjectIds', async () => {
    const validRes = await request(app).get(`/api/projects/${createdProjectId}`);
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.data.ocrResults[0].correctedText, 'DEAL');
    assert.equal(validRes.body.data.editState.cleanupStrokes.length, 1);

    const invalidRes = await request(app).get('/api/projects/invalid-id');
    assert.equal(invalidRes.status, 400);

    const missingRes = await request(app).get('/api/projects/507f1f77bcf86cd799439011');
    assert.equal(missingRes.status, 404);
  });

  it('DELETE /api/projects/:id deletes project and cleans up disk assets', async () => {
    const origPath = path.join(UPLOADS_ROOT, originalAssetUrl.replace('/uploads/', ''));
    const expPath = path.join(UPLOADS_ROOT, exportedAssetUrl.replace('/uploads/', ''));
    assert.equal(fs.existsSync(origPath), true);
    assert.equal(fs.existsSync(expPath), true);

    const delRes = await request(app).delete(`/api/projects/${createdProjectId}`);
    assert.equal(delRes.status, 200);
    createdProjectId = null;

    assert.equal(fs.existsSync(origPath), false);
    assert.equal(fs.existsSync(expPath), false);
  });
});
