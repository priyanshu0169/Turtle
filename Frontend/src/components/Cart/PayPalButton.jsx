import React from 'react'
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";

const PayPalButton = ({amount, onSuccess, onError}) => { 
  const initialOptions = {
    clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID,
    currency: "USD",
    intent: "capture",
  };

  return (
    <PayPalScriptProvider options={initialOptions}>
      <div onClick={(e) => e.preventDefault()}>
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
                  value: amount.toFixed(2)
                },
              }
            ],
            application_context: {
              shipping_preference: "NO_SHIPPING"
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
      </div>
    </PayPalScriptProvider>
  );
}

export default PayPalButton