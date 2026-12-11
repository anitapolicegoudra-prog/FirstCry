package com.firstcry.payment.dto;

import java.math.BigDecimal;

public class RazorpayOrderResponse {
    private String razorpayOrderId;
    private String orderNumber;
    private BigDecimal amount;
    private String currency;
    private String keyId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;

    public RazorpayOrderResponse() {}

    public RazorpayOrderResponse(String razorpayOrderId, String orderNumber, BigDecimal amount, String currency,
                                 String keyId, String customerName, String customerEmail, String customerPhone) {
        this.razorpayOrderId = razorpayOrderId;
        this.orderNumber = orderNumber;
        this.amount = amount;
        this.currency = currency;
        this.keyId = keyId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.customerPhone = customerPhone;
    }

    public String getRazorpayOrderId() { return razorpayOrderId; }
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getKeyId() { return keyId; }
    public void setKeyId(String keyId) { this.keyId = keyId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
}
