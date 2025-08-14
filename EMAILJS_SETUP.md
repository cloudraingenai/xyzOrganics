# EmailJS Setup Guide for xyzOrganics

This guide will help you set up automated email notifications for your xyzOrganics website.

## Step 1: Create an EmailJS Account

1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Click "Sign Up" and create a free account
3. Verify your email address

## Step 2: Add Email Service

1. In your EmailJS dashboard, click "Email Services"
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, Yahoo, etc.)
4. Follow the setup instructions for your chosen provider
5. **Save your Service ID** (e.g., `service_abc123`)

## Step 3: Create Email Templates

You need to create 2 templates:

### Customer Confirmation Template
1. Go to "Email Templates" → "Create New Template"
2. Template Name: "Customer Order Confirmation"
3. Use this template content:

```
Subject: Order Confirmation - {{order_id}} - xyzOrganics

Dear {{customer_name}},

Thank you for your order with xyzOrganics!

Order Details:
- Order ID: {{order_id}}
- Total Amount: {{order_total}}
- Delivery Date: {{delivery_date}}
- Delivery Address: {{customer_address}}

Items Ordered:
{{order_items}}

{{message}}

Best regards,
The xyzOrganics Team
Contact: {{customer_phone}}
```

4. **Save the Template ID** (e.g., `template_customer123`)

### Seller Notification Template
1. Create another template for seller notifications
2. Template Name: "New Order Notification"
3. Use this template content:

```
Subject: New Order Received - {{order_id}}

{{message}}

Customer Details:
- Name: {{customer_name}}
- Email: {{customer_email}}
- Phone: {{customer_phone}}
- Company: {{company_name}}

Delivery Information:
- Address: {{customer_address}}
- Date: {{delivery_date}}

Order Details:
- Order ID: {{order_id}}
- Total: {{order_total}}

Items:
{{order_items}}

Additional Comments:
{{comments}}
```

4. **Save the Template ID** (e.g., `template_seller123`)

## Step 4: Get Your Public Key

1. In EmailJS dashboard, go to "Account" → "General"
2. Find your **Public Key** (e.g., `user_abc123xyz`)

## Step 5: Configure Your Website

1. Create a `.env` file in your project root:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id_here
VITE_EMAILJS_TEMPLATE_ID_CUSTOMER=your_customer_template_id_here
VITE_EMAILJS_TEMPLATE_ID_SELLER=your_seller_template_id_here
VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
```

2. Replace the placeholder values with your actual EmailJS credentials

## Step 6: Test the Setup

1. Place a test order on your website
2. Check if emails are sent to both customer and seller
3. Verify that all template variables are populated correctly

## Important Notes

- **Free Plan Limits**: EmailJS free plan allows 200 emails per month
- **Email Templates**: Make sure to use exactly the variable names shown above: `{{customer_name}}`, `{{order_id}}`, etc.
- **Environment Variables**: All environment variables for Vite must start with `VITE_`
- **Security**: Never commit your `.env` file to version control

## Troubleshooting

### Emails Not Sending
1. Check browser console for errors
2. Verify all environment variables are set correctly
3. Ensure EmailJS service and templates are active
4. Check your EmailJS dashboard for any error logs

### Template Variables Not Working
1. Make sure variable names match exactly (case-sensitive)
2. Check template syntax in EmailJS dashboard
3. Verify template IDs are correct in your `.env` file

### Rate Limits
1. EmailJS free plan has monthly limits
2. Upgrade to paid plan for higher volumes
3. Monitor usage in EmailJS dashboard

## Support

- EmailJS Documentation: https://www.emailjs.com/docs/
- EmailJS Support: Available through their dashboard
- For website issues: Check browser console and network tab

Your email automation will work once you complete these steps!