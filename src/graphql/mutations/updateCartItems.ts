import { gql } from "@apollo/client";

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($cartId: String!, $itemId: Int!, $qty: Float!) {
    updateCartItems(
      input: {
        cart_id: $cartId
        cart_items: [{ cart_item_id: $itemId, quantity: $qty }]
      }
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

export const REMOVE_CART_ITEM = gql`
  mutation RemoveCartItem($cartId: String!, $itemId: Int!) {
    removeItemFromCart(input: { cart_id: $cartId, cart_item_id: $itemId }) {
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