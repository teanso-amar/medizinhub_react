import { gql } from "@apollo/client";

export const SEARCH_PRODUCTS = gql`
  query SearchProducts(
    $search: String
    $filter: ProductAttributeFilterInput
    $sort: ProductAttributeSortInput
    $pageSize: Int!
    $currentPage: Int!
  ) {
    products(
      search: $search
      filter: $filter
      sort: $sort
      pageSize: $pageSize
      currentPage: $currentPage
    ) {
      items {
        name
        sku
        special_price
        not_for_online_sale
        salable_quantity
        quantity_contents
        url_key
        prescription_check
        manufacturer

        small_image {
          url
        }

        price_range {
          minimum_price {
            regular_price {
              value
            }
          }
        }

        cart_status {
          is_in_cart
          quantity
        }

        mhb_custom_attributes(
          codes: [
            "quantity_contents"
            "not_for_online_sale"
            "prescription_check"
          ]
        ) {
          attribute_code
          label
          value
        }
      }
      page_info {
        current_page
        total_pages
      }
      total_count
    }
  }
`;
