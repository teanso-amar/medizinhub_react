import { gql } from "@apollo/client";

export const GET_SINGLE_PRODUCT = gql`
  query GetSingleProduct($urlKey: String!) {
    products(filter: { url_key: { eq: $urlKey } }) {
      items {
        id
        sku
        name
        type_id
        url_key
        special_price
        stock_status
        quantity_contents
        not_for_online_sale
        category_check
        prescription_check
        salable_quantity
        cart_status {
            is_in_cart
            quantity
        }

        price_range {
          minimum_price {
            regular_price {
              value
              currency
            }
          }
        }

        image {
          url
        }

        media_gallery {
          url
          label
        }

        mhb_custom_attributes(
          codes: ["quantity_contents","category_check","prescription_check","manufacturer"]
        ) {
          attribute_code
          label
          value
        }

        description {
          html
        }

        product_details
        uses_of_product
        direction_for_use
        safety_advices
      }
    }
  }
`;
