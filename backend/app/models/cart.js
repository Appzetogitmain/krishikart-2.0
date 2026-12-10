import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 0.5, // 0.5 kg / 0.5 litre (utils/quantityRules.js)
                    default: 1,
                },
            },
        ],
    },
    { timestamps: true }
);

export default mongoose.model("Cart", cartSchema);
