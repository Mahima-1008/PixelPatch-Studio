import mongoose from 'mongoose';

const BoundingBoxSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true, min: 0 },
    y: { type: Number, required: true, min: 0 },
    width: { type: Number, required: true, min: 1 },
    height: { type: Number, required: true, min: 1 },
    normX: { type: Number, default: 0, min: 0, max: 1 },
    normY: { type: Number, default: 0, min: 0, max: 1 },
    normWidth: { type: Number, default: 0, min: 0, max: 1 },
    normHeight: { type: Number, default: 0, min: 0, max: 1 },
  },
  { _id: false }
);

const OcrResultSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    originalText: { type: String, default: '' },
    correctedText: { type: String, default: '' },
    confidence: { type: Number, default: 0, min: 0, max: 100 },
    lineText: { type: String, default: '' },
    isEdited: { type: Boolean, default: false },
    bbox: { type: BoundingBoxSchema, required: true },
  },
  { _id: false }
);

const ReplacementStateSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    text: { type: String, default: '' },
    fontFamily: { type: String, default: 'Arial, Helvetica, sans-serif' },
    fontSize: { type: Number, default: 20, min: 6, max: 300 },
    fontWeight: { type: String, default: '500' },
    color: { type: String, default: '#171717' },
    align: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
    verticalAlign: { type: String, enum: ['top', 'middle', 'bottom'], default: 'middle' },
    letterSpacing: { type: Number, default: 0 },
    lineHeight: { type: Number, default: 1.2 },
    opacity: { type: Number, default: 1, min: 0, max: 1 },
    rotation: { type: Number, default: 0, min: -180, max: 180 },
    offsetNormX: { type: Number, default: 0 },
    offsetNormY: { type: Number, default: 0 },
    boxWidthScale: { type: Number, default: 1, min: 0.1, max: 10 },
  },
  { _id: false }
);

const CleanupSettingsSchema = new mongoose.Schema(
  {
    mode: { type: String, enum: ['none', 'solid', 'blend'], default: 'none' },
    padding: { type: Number, default: 4, min: 0, max: 48 },
  },
  { _id: false }
);

const RegionEditSchema = new mongoose.Schema(
  {
    replacement: { type: ReplacementStateSchema, default: () => ({}) },
    cleanup: { type: CleanupSettingsSchema, default: () => ({}) },
  },
  { _id: false }
);

const StrokePointSchema = new mongoose.Schema(
  {
    normX: { type: Number, required: true, min: 0, max: 1 },
    normY: { type: Number, required: true, min: 0, max: 1 },
  },
  { _id: false }
);

const CleanupStrokeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    points: { type: [StrokePointSchema], default: [] },
    normSize: { type: Number, default: 0.02, min: 0.001, max: 0.5 },
    color: { type: String, default: '#ffffff' },
    opacity: { type: Number, default: 1, min: 0, max: 1 },
  },
  { _id: false }
);

const EditStateSchema = new mongoose.Schema(
  {
    regionEdits: {
      type: Map,
      of: RegionEditSchema,
      default: () => new Map(),
    },
    cleanupStrokes: {
      type: [CleanupStrokeSchema],
      default: [],
    },
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required.'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters.'],
      default: 'Untitled Project',
    },
    originalImageUrl: {
      type: String,
      required: [true, 'Original image path is required.'],
      trim: true,
    },
    exportedImageUrl: {
      type: String,
      default: null,
      trim: true,
    },
    imageWidth: {
      type: Number,
      required: [true, 'Image width is required.'],
      min: [1, 'Image width must be at least 1px.'],
    },
    imageHeight: {
      type: Number,
      required: [true, 'Image height is required.'],
      min: [1, 'Image height must be at least 1px.'],
    },
    status: {
      type: String,
      enum: ['draft', 'ocr_completed', 'edited', 'exported'],
      default: 'draft',
    },
    ocrResults: {
      type: [OcrResultSchema],
      default: [],
    },
    editState: {
      type: EditStateSchema,
      default: () => ({ regionEdits: {}, cleanupStrokes: [] }),
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ updatedAt: -1 });

export const Project = mongoose.model('Project', ProjectSchema);
