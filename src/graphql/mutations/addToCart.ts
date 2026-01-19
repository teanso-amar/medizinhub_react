import { gql } from "@apollo/client";

export const ADD_TO_CART = gql`
  mutation AddToCart($cartId: String!, $sku: String!, $qty: Float!) {
    addProductsToCart(
      cartId: $cartId
      cartItems: [{ sku: $sku, quantity: $qty }]
    ) {
      cart {
        id
        items {
          id
          quantity
          product {
            sku
            name
          }
        }
        prices {
          grand_total {
            value
            currency
          }
        }
      }
    }
  }
`;