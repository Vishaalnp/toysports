# Order Tracking & Cancellation Implementation

## Overview
This document outlines the complete order tracking, cancellation, and invoice generation system implemented for the ToySports e-commerce platform.

## Features Implemented

### 1. Backend Enhancements

#### Order Model (server/models/Order.js)
- **Enhanced Status System**: 10-state order workflow
  - Pending → Payment Confirmed → Processing → Packed → Shipped → Out for Delivery → Delivered
  - Cancellation workflow: Cancelled → Returned → Refunded
  
- **New Fields Added**:
  - `orderStatus`: Current order status (enum with 10 states)
  - `statusHistory[]`: Array tracking all status changes with timestamps and notes
  - `trackingNumber`: Courier tracking ID
  - `courierName`: Shipping company name
  - `estimatedDelivery`: Expected delivery date
  - `isCancelled`, `cancellationReason`, `cancelledAt`, `cancelledBy`: Cancellation tracking
  - `refundStatus`, `refundAmount`, `refundDate`: Refund management
  - `invoiceNumber`: Auto-generated invoice reference (format: INV-YYYYMMDD-XXXXX)
  - `discount`, `promoCode`: Discount tracking

- **New Methods**:
  - `canBeCancelled()`: Checks if order is eligible for cancellation
  - Pre-save hook for automatic invoice number generation

#### Order Controller (server/controllers/orderController.js)
- **New API Endpoints**:
  - `updateOrderStatus()`: Admin can update order status with tracking info
  - `cancelOrder()`: Users/admins can cancel orders with automatic stock restoration
  - `getOrderTracking()`: Retrieve complete order timeline and status history

#### Order Routes (server/routes/orderRoutes.js)
- `PUT /api/orders/:id/status` - Update order status (admin only)
- `PUT /api/orders/:id/cancel` - Cancel order (user/admin)
- `GET /api/orders/:id/tracking` - Get order tracking details

### 2. Frontend Enhancements

#### Invoice Generator (client/src/utils/invoiceGenerator.js)
- **PDF Generation**: Professional invoice template using jsPDF
- **Features**:
  - Company branding and contact info
  - Order details table with item breakdown
  - Tax calculations (GST @ 18%)
  - Discount handling
  - Payment method display
  - Shipping address
  - Terms and conditions
  - Print-optimized layout

- **Functions**:
  - `generateInvoice(order)`: Creates and downloads PDF
  - `printInvoice(order)`: Direct print without download

#### Shop Context (client/src/context/ShopContext.jsx)
- **New Functions**:
  - `cancelOrder(orderId, reason)`: Cancel order with reason
  - `updateOrderStatus(orderId, statusData)`: Admin status update
  - `getOrderTracking(orderId)`: Fetch tracking timeline
  - All integrated with backend API

#### User Dashboard (client/src/pages/Dashboard.jsx)
- **Enhanced Order Cards**:
  - Color-coded status badges (10 states with specific colors)
  - Track Order button with timeline modal
  - Cancel Order button (conditional based on status)
  - Download Invoice button
  
- **Order Tracking Modal**:
  - Current status display
  - Tracking number and courier info
  - Estimated delivery date
  - Complete timeline with status history
  - Visual timeline with gradient indicators

- **Order Cancellation Modal**:
  - Reason selection dropdown (7 predefined reasons)
  - Warning message about irreversibility
  - Confirmation UI with dual-button UX

#### Admin Panel (client/src/pages/AdminPage.jsx)
- **Enhanced Orders Tab**:
  - Invoice number display
  - Tracking number preview
  - Color-coded status badges (all 10 states)
  - Action buttons: View/Update, Print Invoice
  - Improved order item display (shows first 2 items + count)

- **Order Update Modal**:
  - Full order details view
  - Customer information
  - Order items breakdown
  - Status update dropdown (10 states)
  - Shipping information section (shown for Shipped/Out for Delivery)
    - Tracking number input
    - Courier name input
    - Estimated delivery date picker
  - Optional status note field
  - Real-time order list refresh after update

### 3. Dependencies Added
```json
{
  "jspdf": "^2.5.2",
  "jspdf-autotable": "^3.8.4"
}
```

## User Workflows

### Customer Order Tracking
1. Navigate to Dashboard → My Orders
2. Click "Track Order" button on any order
3. View real-time status in modal:
   - Current status with icon
   - Tracking number and courier (if shipped)
   - Estimated delivery date
   - Complete timeline of status changes
4. Click Download Invoice to get PDF

### Customer Order Cancellation
1. Navigate to Dashboard → My Orders
2. Click "Cancel" button (only shown for cancelable orders)
3. Select cancellation reason from dropdown
4. Confirm cancellation
5. Stock automatically restored
6. Refund initiated for prepaid orders

### Admin Order Management
1. Navigate to Admin Console → Orders tab
2. View all orders with enhanced details
3. Click "Eye" icon to update order status:
   - Select new status from dropdown
   - Add tracking info (for shipped orders)
   - Add optional status note
   - Click "Update Status"
4. Click "Printer" icon to print invoice directly
5. Order list refreshes with updated status

## Status Colors
- **Pending**: Yellow - Order placed, awaiting payment confirmation
- **Payment Confirmed**: Cyan - Payment received, ready for processing
- **Processing**: Purple - Order being prepared
- **Packed**: Purple - Items packed, ready to ship
- **Shipped**: Blue - Order dispatched
- **Out for Delivery**: Blue - Final delivery stage
- **Delivered**: Green - Successfully delivered
- **Cancelled**: Red - Order cancelled
- **Returned**: Red - Order returned by customer
- **Refunded**: Red - Refund processed

## Stock Management
- Cancellation automatically restores product stock
- Stock updates immediately reflected on product cards
- Real-time stock indicators with color coding:
  - Red: Out of stock (0)
  - Orange: Critical (1-5)
  - Yellow: Low (6-10)
  - Green: Available (11+)

## Technical Notes
- All modals use Framer Motion for smooth animations
- Invoice PDFs include auto-generated invoice numbers
- Order tracking timeline shows from newest to oldest
- Cancel button only appears for orders in cancelable states
- Admin updates trigger real-time context refresh
- All date fields use ISO format for consistency
- Stock restoration happens atomically with cancellation

## Testing Checklist
- [ ] Place order and verify status progression
- [ ] Track order and view timeline
- [ ] Cancel order and check stock restoration
- [ ] Download invoice PDF
- [ ] Admin: Update order status with tracking info
- [ ] Admin: Print invoice
- [ ] Verify status color coding
- [ ] Test conditional cancel button visibility
- [ ] Verify refund status for prepaid orders
- [ ] Check invoice number auto-generation

## Future Enhancements
- Email notifications for status updates
- SMS tracking updates
- Customer review prompt after delivery
- Return request workflow
- Bulk order status updates (admin)
- Order analytics dashboard
- Export orders to CSV/Excel
