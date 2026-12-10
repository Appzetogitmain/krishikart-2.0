import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: String,
    image: String,
    quantity: {
        type: Number,
        required: true,
        min: 0.5 // 0.5 kg / 0.5 litre (utils/quantityRules.js)
    },
    unit: String,
    price: {
        type: Number,
        required: true
    },
    subtotal: {
        type: Number,
        required: true
    },
    isBulkRate: {
        type: Boolean,
        default: false
    },
    isShortage: {
        type: Boolean,
        default: false
    },
    shortageQty: {
        type: Number,
        default: 0
    },
    packedQuantity: {
        type: Number,
        default: 0
    },
    // What the customer kept at the door; set only when some of the item was given back (partial delivery)
    deliveredQuantity: {
        type: Number,
        default: null
    }
}, { _id: false });

const returnItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: String,
    quantity: {
        type: Number,
        required: true,
        min: 0.5
    },
    unit: String
}, { _id: false });

const returnRequestSchema = new mongoose.Schema({
    items: {
        type: [returnItemSchema],
        default: []
    },
    reason: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'pickup_assigned', 'picked_up', 'completed'],
        default: 'pending'
    },
    reviewedByFranchiseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Franchise',
        default: null
    },
    franchiseReviewReason: {
        type: String,
        default: ''
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    pickupDeliveryPartnerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Delivery',
        default: null
    },
    pickupAssignedAt: {
        type: Date,
        default: null
    },
    pickupPickedAt: {
        type: Date,
        default: null
    },
    pickupCompletedAt: {
        type: Date,
        default: null
    },
    requestedAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Relaxed for legacy support
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    franchiseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Franchise',
        default: null
    },
    /** True when the current assignee was chosen by nearest-franchise auto-assignment (reject → reassign flow). */
    franchiseAutoAccepted: {
        type: Boolean,
        default: false
    },
    allowPartialFulfillment: {
        type: Boolean,
        default: false
    },
    partialFulfillmentApprovedAt: {
        type: Date,
        default: null
    },
    /** Same value on all sibling orders when checkout was split by product category. */
    orderGroupId: {
        type: String,
        default: null,
    },
    /** Category this fulfillment slice belongs to (split orders). */
    fulfillmentCategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null,
    },
    deliveryPartnerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Delivery',
        default: null
    },
    items: [orderItemSchema],
    // Delivery request sent to all suitable partners; the first to accept gets the order (utils/deliveryDispatch.js)
    deliveryOffer: {
        offeredTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Delivery' }],
        offeredAt: { type: Date, default: null },
        acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', default: null },
        acceptedAt: { type: Date, default: null },
        alertedAt: { type: Date, default: null }, // franchise told nobody accepted in time
    },
    // Delivery partners who handed this task back; auto-assignment skips them
    deliveryRejectedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Delivery' }],
    // true when the system picked the delivery partner (not the franchise)
    autoDispatched: { type: Boolean, default: false },
    // Packed weight entered by the franchise (kg); decides bike/scooter (up to 20 kg) or auto/four-wheeler
    packedWeightKg: { type: Number, default: 0 },
    numberOfPackages: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    subtotal: {
        type: Number,
        required: true
    },
    deliveryFee: {
        type: Number,
        default: 0
    },
    platformFee: {
        type: Number,
        default: 0
    },
    tax: {
        type: Number,
        default: 0
    },
    paymentMethod: {
        type: String,
        enum: ['Wallet', 'Credit', 'UPI', 'Card', 'COD', 'Wallet + Online', 'Credit + Online'],
        required: true
    },
    walletAmountUsed: {
        type: Number,
        default: 0
    },
    creditAmountUsed: {
        type: Number,
        default: 0
    },
    onlineAmountPaid: {
        type: Number,
        default: 0
    },
    // Set when the customer refused the order at the door (or it was not acceptable). The order is then
    // Cancelled; goodsStatus tracks the goods coming back to the franchise.
    deliveryRefusal: {
        reason: { type: String, default: '' },
        reasonLabel: { type: String, default: '' },
        note: { type: String, default: '' },
        refusedAt: { type: Date, default: null },
        deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', default: null },
        goodsStatus: { type: String, enum: ['with_delivery', 'restocked', 'written_off'], default: undefined },
        // The partner handed the goods back to the franchise (franchise code entered)
        handedBackAt: { type: Date, default: null },
        resolvedAt: { type: Date, default: null }
    },
    // UPI paid at the door on a Razorpay QR made for this order (utils/doorUpi.js). status: created -> paid
    doorUpi: {
        kind: { type: String, enum: ['qr', 'checkout'], default: undefined }, // checkout = Razorpay payment window (no QR Codes on the account)
        rzpOrderId: { type: String, default: '' },
        qrId: { type: String, default: '' },
        amount: { type: Number, default: 0 },
        imageUrl: { type: String, default: '' },
        status: { type: String, enum: ['created', 'paid', 'closed'], default: undefined },
        paymentId: { type: String, default: '' },
        vpa: { type: String, default: '' },
        paidAt: { type: Date, default: null },
        closeBy: { type: Date, default: null },
        createdAt: { type: Date, default: null }
    },
    // The customer kept only some items at the door (see utils/partialDelivery.js). The rest goes back to
    // the franchise like refused goods; totalAmount/discountAmount/tax already show the smaller order.
    partialReturn: {
        items: [{
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            name: String,
            unit: String,
            quantity: Number,
            price: Number,
            value: Number,
            _id: false
        }],
        reason: { type: String, default: '' },
        returnedValue: { type: Number, default: 0 },
        originalTotal: { type: Number, default: 0 },
        refundAmount: { type: Number, default: 0 }, // prepaid orders: given back to wallet / KK Credit
        refundedAt: { type: Date, default: null },
        at: { type: Date, default: null },
        deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', default: null },
        goodsStatus: { type: String, enum: ['with_delivery', 'restocked', 'written_off'], default: undefined },
        handedBackAt: { type: Date, default: null },
        resolvedAt: { type: Date, default: null }
    },
    // Delivery confirmation codes (see utils/deliveryOtp.js). The codes themselves are never
    // returned unless explicitly selected, so the delivery partner cannot see them.
    deliveryOtp: {
        customerCode: { type: String, select: false },
        franchiseCode: { type: String, select: false },
        generatedAt: { type: Date, default: null },
        customerVerifiedAt: { type: Date, default: null },
        franchiseVerifiedAt: { type: Date, default: null },
        customerAttempts: { type: Number, default: 0 },
        customerLockedUntil: { type: Date, default: null },
        franchiseAttempts: { type: Number, default: 0 },
        franchiseLockedUntil: { type: Date, default: null }
    },
    codTracking: {
        isCollected: {
            type: Boolean,
            default: false
        },
        collectedAmount: {
            type: Number,
            default: 0
        },
        collectedAt: {
            type: Date,
            default: null
        },
        collectedByDeliveryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Delivery',
            default: null
        },
        // cash = the delivery partner took cash (to be handed to the franchise);
        // upi_razorpay = paid by UPI on the Razorpay QR shown in the delivery app (verified by Razorpay);
        // upi_franchise_qr = older orders: paid by UPI straight to the franchise's QR, so there is no cash to hand over
        // Split payment at the door (e.g. ₹200 cash + ₹100 UPI). collectedAmount is the cash part
        // (what the partner hands to the franchise); upiAmount went straight to the franchise's QR.
        cashAmount: { type: Number, default: 0 },
        upiAmount: { type: Number, default: 0 },
        creditAmount: { type: Number, default: 0 }, // charged to the customer's KK Credit at the door
        upiPaymentId: { type: String, default: '' }, // Razorpay payment of the UPI part
        collectionMode: {
            type: String,
            enum: ['cash', 'upi_razorpay', 'upi_franchise_qr', 'kk_credit'],
            default: 'cash'
        },
        remittanceStatus: {
            type: String,
            enum: ['pending', 'submitted', 'verified'],
            default: 'pending'
        },
        remittanceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'DeliveryCodRemittance',
            default: null
        },
        remittedAt: {
            type: Date,
            default: null
        },
        verifiedAt: {
            type: Date,
            default: null
        }
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
        default: 'Pending'
    },
    orderStatus: {
        type: String,
        enum: ['Placed', 'Assigned', 'Accepted', 'Packed', 'Procuring', 'Ready', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled', 'Received', 'pending'],
        default: 'Placed'
    },
    statusHistory: [
        {
            status: String,
            updatedAt: { type: Date, default: Date.now },
            updatedBy: String, // role like 'user', 'franchise', 'delivery'
            message: String // e.g. "Delivery request accepted by the partner"
        }
    ],
    shippingAddress: {
        type: String,
        required: true
    },
    shippingLocation: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            default: [0, 0]
        },
        city: String,
        area: String
    },
    assignmentAttempts: [
        {
            franchiseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Franchise' },
            attemptedAt: { type: Date, default: Date.now },
            reason: { type: String, enum: ['unresponsive', 'rejected', 'auto-assigned'], default: 'unresponsive' }
        }
    ],
    deliveryShift: {
        type: String,
        required: true
    },
    estimatedDelivery: {
        type: Date
    },
    deliveredAt: {
        type: Date
    },
    returnRequests: {
        type: [returnRequestSchema],
        default: []
    },
    bilty: {
        biltyNumber: String,
        generatedAt: Date,
        numberOfPackages: Number,
        items: [{
            name: String,
            quantity: Number,
            unit: String
        }],
        totalWeight: String,
        fromFranchise: String,
        toCustomer: String,
        toAddress: String,
        deliveryPartner: String,
        vehicleNumber: String,
        vehicleType: String
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    couponCode: {
        type: String,
        default: ''
    },
    discountAmount: {
        type: Number,
        default: 0
    },
    scheduledDate: {
        type: Date,
        default: null
    },
    isPreOrder: {
        type: Boolean,
        default: false
    },
    scheduleReminderSentAt: {
        type: Date,
        default: null
    },
    // Set once when a cancelled order's refund has been processed (guards double refunds)
    refundProcessedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

orderSchema.index({ shippingLocation: "2dsphere" });

const Order = mongoose.model('Order', orderSchema);

export default Order;
