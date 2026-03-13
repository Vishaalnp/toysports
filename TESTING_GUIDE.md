# Testing Guide - Order Tracking & Cancellation Features

## Prerequisites
- Server running on http://localhost:5000
- Client running on http://localhost:5174
- User account created and logged in
- At least one order placed

## User Features Testing

### 1. View Order Status
1. Navigate to Dashboard (Profile icon → Dashboard)
2. Scroll to "My Orders" section
3. Verify order cards show:
   - ✅ Order ID (last 8 characters)
   - ✅ Order date
   - ✅ Total amount
   - ✅ Status badge with appropriate color
   - ✅ Product items with quantities
   - ✅ Three action buttons (Track, Cancel, Invoice)

### 2. Track Order
1. Click "Track Order" button on any order
2. Modal should appear showing:
   - ✅ Current status with icon
   - ✅ Order ID
   - ✅ Tracking number (if order is shipped)
   - ✅ Courier name (if available)
   - ✅ Estimated delivery date (if set)
   - ✅ Timeline of all status changes
   - ✅ Timeline shows newest first with blue gradient line
3. Click X or outside modal to close

### 3. Cancel Order
1. Find an order with "Cancel" button (only shown for cancelable orders)
2. Click "Cancel" button
3. Modal should appear with:
   - ✅ Warning message
   - ✅ Reason dropdown with 7 options
4. Select a cancellation reason
5. Click "Confirm Cancellation"
6. Order should:
   - ✅ Status changes to "Cancelled" (red badge)
   - ✅ Cancel button disappears
   - ✅ Product stock restored (check product page)

### 4. Download Invoice
1. Click "Invoice" button on any order
2. PDF should automatically download with:
   - ✅ Company logo and details
   - ✅ Customer shipping address
   - ✅ Order items table
   - ✅ Subtotal, tax, discount calculations
   - ✅ Payment information
   - ✅ Invoice number (INV-YYYYMMDD-XXXXX format)

## Admin Features Testing

### 1. View All Orders
1. Login as admin
2. Navigate to Admin Console (Admin icon in header)
3. Click "Orders" tab
4. Verify table shows:
   - ✅ Order ID and Invoice Number
   - ✅ Customer name and email
   - ✅ First 2 items + count
   - ✅ Total amount
   - ✅ Payment method
   - ✅ Status badge with correct color
   - ✅ Tracking number preview (if available)
   - ✅ Order date
   - ✅ Two action buttons (Eye, Printer)

### 2. Update Order Status
1. Click the "Eye" icon on any order
2. Modal should appear with:
   - ✅ Order details (customer, amount, payment, date)
   - ✅ List of all order items
   - ✅ Status dropdown with 10 options
3. Select a new status (e.g., "Processing")
4. Add optional status note
5. Click "Update Status"
6. Verify:
   - ✅ Modal closes
   - ✅ Order table refreshes
   - ✅ New status appears in badge
   - ✅ User can see update in their dashboard

### 3. Add Tracking Information
1. Click "Eye" icon on an order
2. Change status to "Shipped" or "Out for Delivery"
3. Verify shipping section appears with:
   - ✅ Tracking Number input field
   - ✅ Courier Name input field
   - ✅ Estimated Delivery date picker
4. Fill in the tracking details:
   - Tracking Number: TEST123456
   - Courier Name: Blue Dart
   - Estimated Delivery: [Select a future date]
5. Add status note: "Order shipped via express delivery"
6. Click "Update Status"
7. Verify:
   - ✅ Tracking number shows in orders table
   - ✅ User can see tracking info in their tracking modal

### 4. Print Invoice
1. Click the "Printer" icon on any order
2. Verify:
   - ✅ PDF generates and opens in new window/downloads
   - ✅ Invoice contains all order details
   - ✅ Format is professional and print-ready

## Status Color Verification

Check that these colors appear correctly:
- ⚪ Pending → Yellow badge
- 🔵 Payment Confirmed → Cyan badge
- 🟣 Processing → Purple badge
- 🟣 Packed → Purple badge
- 🔵 Shipped → Blue badge
- 🔵 Out for Delivery → Blue badge
- 🟢 Delivered → Green badge
- 🔴 Cancelled → Red badge
- 🔴 Returned → Red badge
- 🔴 Refunded → Red badge

## Edge Cases to Test

1. **Cancel Button Visibility**
   - ✅ Cancel button should NOT appear for:
     - Delivered orders
     - Cancelled orders
     - Shipped orders (depends on business logic)
     - Out for Delivery orders

2. **Stock Restoration**
   - Place order for a product
   - Note the product's stock count
   - Cancel the order
   - ✅ Verify product stock increased by order quantity

3. **Tracking Information Display**
   - Update order to "Pending" status
   - ✅ Tracking section should NOT show in modal
   - Update to "Shipped"
   - ✅ Tracking section appears with fields

4. **Empty States**
   - New user with no orders
   - ✅ "No orders yet" message in dashboard
   - Admin with no orders in system
   - ✅ "No orders yet" message in orders tab

5. **Invoice Generation**
   - Order with discount
   - ✅ Discount appears in invoice
   - Order with multiple items
   - ✅ All items listed in table
   - Order with tax
   - ✅ Tax calculated correctly (18% GST)

## Expected Behavior Summary

### User Side
1. ✅ Real-time order status updates from admin
2. ✅ Ability to track orders with timeline view
3. ✅ Conditional cancel button (only for cancelable orders)
4. ✅ Invoice download functionality
5. ✅ Visual feedback with color-coded statuses

### Admin Side
1. ✅ Comprehensive order management interface
2. ✅ Status update with tracking information
3. ✅ Direct invoice printing
4. ✅ Real-time order list updates
5. ✅ Detailed order view in modal

## Known Styling Warnings
- Tailwind CSS class suggestions (e.g., `bg-gradient-to-r` → `bg-linear-to-r`)
- These are linting suggestions and don't affect functionality
- Can be safely ignored or fixed in future updates

## Troubleshooting

**Issue**: Invoice doesn't download
- **Solution**: Check browser popup blocker settings
- **Solution**: Ensure jsPDF dependencies are installed (`npm install`)

**Issue**: Tracking modal shows "No tracking updates"
- **Solution**: Admin needs to update order status first
- **Solution**: Check that statusHistory is being saved in backend

**Issue**: Cancel button doesn't appear
- **Solution**: Check order status (must be in cancelable state)
- **Solution**: Verify canBeCancelled() method in Order model

**Issue**: Order status not updating in real-time
- **Solution**: Refresh the page manually
- **Solution**: Check that fetchAllOrders() is called after updates

## Success Criteria
☑️ All user features work as expected
☑️ All admin features work as expected
☑️ Status colors are correct
☑️ Modals open and close smoothly
☑️ Invoice PDFs generate correctly
☑️ Stock restoration works on cancellation
☑️ Tracking information displays properly
☑️ No console errors
☑️ Responsive design works on mobile
