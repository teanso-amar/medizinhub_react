import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const httpLink = new HttpLink({
  uri: "/api/graphql",
  credentials: "include", 
});

const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    typePolicies: {
      SimpleProduct: {
        keyFields: ["sku"],
      },
      ProductInterface: {
        keyFields: ["sku"],
        merge(existing, incoming) {
          return { ...existing, ...incoming };
        },
      },
      Cart: {
        keyFields: ["id"],
        fields: {
          items: {
            merge(_, incoming) {
              return incoming;
            }
          },
          prices: {
            merge(existing, incoming) {
              if (!incoming) return existing;
              return { ...existing, ...incoming };
            }
          }
        }
      },
      CartItemInterface: {
        keyFields: ["id"],
      },
      SimpleCartItem: {
        keyFields: ["id"],
      },
    },
  }),
});

export default apolloClient;