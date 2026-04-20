import mongoose from 'mongoose';

const { Schema } = mongoose;

export const SOURCE_TYPES = ['OSINT', 'HUMINT', 'IMINT'];

const ImageSchema = new Schema(
  {
    url: { type: String, required: true },
    thumbnailUrl: String,
    path: String,
    caption: String,
    contentType: String,
    originalName: String,
    size: Number
  },
  { _id: false }
);

const IngestSchema = new Schema(
  {
    method: {
      type: String,
      enum: ['upload', 's3', 'mongodb', 'seed', 'api'],
      default: 'api'
    },
    originalFileName: String,
    batchId: String
  },
  { _id: false }
);

const createSchema = (sourceType) => {
  const IntelligenceSchema = new Schema(
    {
      type: {
        type: String,
        enum: SOURCE_TYPES,
        default: sourceType,
        immutable: true,
        required: true
      },
      title: { type: String, required: true, trim: true, maxlength: 180 },
      description: { type: String, trim: true, maxlength: 3000 },
      source: { type: String, required: true, trim: true, index: true },
      sourceUri: { type: String, trim: true },
      confidence: { type: Number, min: 0, max: 1, default: 0.5, index: true },
      tags: [{ type: String, lowercase: true, trim: true, index: true }],
      observedAt: { type: Date, default: Date.now, index: true },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          required: true,
          default: 'Point'
        },
        coordinates: {
          type: [Number],
          required: true,
          validate: {
            validator(value) {
              return (
                Array.isArray(value) &&
                value.length === 2 &&
                value[0] >= -180 &&
                value[0] <= 180 &&
                value[1] >= -90 &&
                value[1] <= 90
              );
            },
            message: 'coordinates must be [longitude, latitude]'
          }
        },
        place: { type: String, trim: true }
      },
      images: [ImageSchema],
      metadata: { type: Schema.Types.Mixed, default: {} },
      ingest: { type: IngestSchema, default: () => ({}) }
    },
    {
      timestamps: true,
      collection: `${sourceType.toLowerCase()}_items`,
      toJSON: {
        virtuals: true,
        transform(_doc, ret) {
          ret.id = ret._id.toString();
          delete ret._id;
          delete ret.__v;
          return ret;
        }
      }
    }
  );

  IntelligenceSchema.index({ location: '2dsphere' });
  IntelligenceSchema.index({ observedAt: -1, type: 1 });
  IntelligenceSchema.index({ sourceUri: 1 }, { unique: true, sparse: true });
  IntelligenceSchema.index({ title: 'text', description: 'text', source: 'text', tags: 'text', 'location.place': 'text' });

  return IntelligenceSchema;
};

export const OsintItem = mongoose.model('OsintItem', createSchema('OSINT'));
export const HumintItem = mongoose.model('HumintItem', createSchema('HUMINT'));
export const ImintItem = mongoose.model('ImintItem', createSchema('IMINT'));

export const modelsByType = {
  OSINT: OsintItem,
  HUMINT: HumintItem,
  IMINT: ImintItem
};

export const modelForType = (type) => {
  const normalized = String(type || '').toUpperCase();
  if (!modelsByType[normalized]) {
    throw new Error(`Unsupported source type: ${type}`);
  }
  return modelsByType[normalized];
};

