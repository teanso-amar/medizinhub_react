import { gql } from "@apollo/client";

export const GET_CATEGORIES = gql`
  query GetCategories(
    $parentIds: [String!]
    $pageSize: Int!
    $currentPage: Int!
  ) {
    categories(
      filters: { parent_id: { in: $parentIds } }
      pageSize: $pageSize
      currentPage: $currentPage
    ) {
      total_count
      items {
    id
        uid
        level
        name
        path
        children_count
        children {
          id
          uid
          level
          name
          path
          children_count
          children {
            id
            uid
            level
            name
            path
          }
        }
        products(pageSize: 10, currentPage: 1) {
          items {
            name
            manufacturer
            sku
          }
        }
      }
      page_info {
        current_page
        page_size
        total_pages
      }
    }
  }
`;
