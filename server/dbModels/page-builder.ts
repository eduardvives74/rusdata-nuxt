import mongoose from "mongoose";

const layoutConfigSchema = new mongoose.Schema({
  desktop: { type: Number, default: 1 },
  tablet: { type: Number, default: 1 },
  mobile: { type: Number, default: 1 }
}, { _id: false });

const componentBlockSchema = new mongoose.Schema({
  id: String,
  type: String,
  props: mongoose.Schema.Types.Mixed,
  content: String,
  children: [mongoose.Schema.Types.Mixed],
  order: Number,
  layout: layoutConfigSchema
}, { _id: false });

const columnSchema = new mongoose.Schema({
  id: String,
  blocks: [componentBlockSchema],
  order: Number
}, { _id: false });

const sectionSchema = new mongoose.Schema({
  id: String,
  columns: [columnSchema],
  layout: layoutConfigSchema,
  order: Number,
  props: mongoose.Schema.Types.Mixed
}, { _id: false });

const schema: any = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    sections: [sectionSchema],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("PageBuilder", schema, "page_builder");