import { gql } from "@apollo/client";

export const GET_CUSTOMER = gql`
  query GetCustomer {
    customer {
      firstname
      lastname
      email
    }
    customerCart {
      id
      items {
        id
        quantity
        product {
          name
          sku
          thumbnail {
            url
          }
        }
        prices {
          price {
            value
            currency
          }
        }
      }
      prices {
        grand_total {
          value
          currency
        }
        subtotal_excluding_tax {
          value
          currency
        }
      }
    }
  }
`;


export const GET_CUSTOMER_INFO = gql`
  query GetCustomerInfo {
    customer {
      email
      firstname
      lastname
    }
  }
`;