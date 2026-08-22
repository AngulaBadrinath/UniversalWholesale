import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Category name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      default: '📦',
    },
    iconUrl: {
      type: String,
      default: '',
    },
    tone: {
      type: String,
      default: 'lime',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isGlobal: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
)

categorySchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }
  if (this.sortOrder && !this.order) {
    this.order = this.sortOrder
  } else if (this.order && !this.sortOrder) {
    this.sortOrder = this.order
  }
  next()
})

export const Category = mongoose.model('Category', categorySchema)