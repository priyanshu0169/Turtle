import React from 'react'
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";

const PayPalButton = ({amount, onSuccess, onError}) => { 
  const initialOptions = {
    "client-id": "AeqO-cI7N60S4MVht11Cvg1T9-EG_igd_95D511BYDeryVWWcdki3zbML2hD-TFp5cQc2ha0TGRz5Djk",
    currency: "USD",
    intent: "capture",
  };

  return (
    <PayPalScriptProvider options={initialOptions}>
      <PayPalButtons
        style={{ 
          layout: "vertical",
          color: "gold",
          shape: "rect",
          label: "paypal"
        }}
        createOrder={(data, actions) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: { 
                  currency_code: "USD",
                  value: amount.toFixed(2) // Ensure 2 decimal places
                },
              }
            ],
            application_context: {
              shipping_preference: "NO_SHIPPING" // Since you're collecting shipping separately
            }
          });
        }}
        onApprove={async (data, actions) => {
          try {
            const details = await actions.order.capture();
            console.log("PayPal payment captured:", details);
            onSuccess(details);
          } catch (error) {
            console.error("Error capturing PayPal payment:", error);
            onError(error);
          }
        }}
        onError={(err) => {
          console.error("PayPal error:", err);
          onError(err);
        }}
        onCancel={() => {
          console.log("PayPal payment cancelled by user");
        }}
      />
    </PayPalScriptProvider>
  );
}

export default PayPalButton