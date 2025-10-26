import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginLandingPageGraphQLPlayground } from '@apollo/server-plugin-landing-page-graphql-playground';

// ===== ENV (po želji nastavi v compose) =====
const USER_URL     = process.env.USER_URL     || 'http://user-service:5000';
const AIRPORT_URL  = process.env.AIRPORT_URL  || 'http://airport-service:8000';
const FLIGHTS_URL  = process.env.FLIGHTS_URL  || 'http://flights-service:4001'; // <-- popravljeno ime

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ====== GraphQL shema ======
const typeDefs = /* GraphQL */ `
  scalar Date

  type User {
    id: Int!
    email: String!
    name: String
    is_admin: Boolean!
  }

  type Flight {
    id: ID!
    date: Date!
    takeoffTime: String!
    landingTime: String!
    airplane: String!
    passengers: Int!
    airport: String!
    purpose: String!
    status: String!
    user: User
  }

  type Airport {
    id: Int!
    name: String!
    location: String!
    planes: [Plane!]!      # <-- DODANO
  }

  type Plane {
    id: Int!
    model: String!
    capacity: Int!
    airport: Airport
  }

  type Query {
    me: User
    myFlights(status: String, date: String): [Flight!]!
    airports: [Airport!]!
    planes(airportId: Int): [Plane!]!
  }
`;

// ====== Resolverji ======
const resolvers = {
  Date: {
    __parseValue: (v) => new Date(v),
    __serialize: (v) => new Date(v).toISOString(),
    __parseLiteral: (ast) => new Date(ast.value),
  },

  Query: {
    me: async (_root, _args, { token }) => {
      const r = await fetch(`${USER_URL}/me`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!r.ok) return null;
      return r.json();
    },

    myFlights: async (_root, args, { token }) => {
      const qs = new URLSearchParams();
      if (args.status) qs.set('status', args.status);
      if (args.date) qs.set('date', args.date);

      const r = await fetch(`${FLIGHTS_URL}/api/flights?${qs.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!r.ok) throw new Error(`flights ${r.status}`);
      const list = await r.json();
      return list.map(f => ({ ...f, id: f._id || f.id }));
    },

    airports: async () => {
      const r = await fetch(`${AIRPORT_URL}/airports`);
      if (!r.ok) throw new Error(`airports ${r.status}`);
      return r.json();
    },

    planes: async (_root, args) => {
      const r = await fetch(`${AIRPORT_URL}/planes`);
      if (!r.ok) throw new Error(`planes ${r.status}`);
      let data = await r.json();
      if (args.airportId) data = data.filter(p => Number(p.airport_id) === Number(args.airportId));
      return data.map(p => ({ ...p, id: p.id }));
    },
  },

  Airport: {
    // <-- NOV resolver: letala za določeno letališče
    planes: async (airport) => {
      const r = await fetch(`${AIRPORT_URL}/planes`);
      if (!r.ok) return [];
      const all = await r.json();
      return all.filter(p => String(p.airport_id) === String(airport.id));
    },
  },

  Flight: {
    user: async (_flight, _args, { token }) => {
      const r = await fetch(`${USER_URL}/me`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!r.ok) return null;
      return r.json();
    }
  },

  Plane: {
    airport: async (plane) => {
      const r = await fetch(`${AIRPORT_URL}/airports/${plane.airport_id}`);
      if (!r.ok) return null;
      return r.json();
    }
  }
};

// ====== Apollo server ======
const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginLandingPageGraphQLPlayground()],
});

await server.start();

// JWT iz headerja damo v context
app.use('/graphql', expressMiddleware(server, {
  context: async ({ req }) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    return { token };
  }
}));

app.get('/', (_req, res) => res.send('GraphQL Gateway running. Open /graphql for Playground.'));

const PORT = process.env.PORT || 8090;
app.listen(PORT, () => console.log(`GraphQL Gateway on http://localhost:${PORT}/graphql`));
