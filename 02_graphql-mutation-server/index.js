import { ApolloServer } from '@apollo/server'; 
import { expressMiddleware } from '@as-integrations/express5'; 
import express from 'express';
import cors from 'cors'; 

const users = [
  { id: '1', username: 'Alice', age: 25 },
  { id: '2', username: 'Bob', age: 30 },
  { id: '3', username: 'Charlie', age: 35 },
];

const posts = [
  { id: '101', title: 'GraphQL Intro', content: 'GraphQL은 REST API 대신 사용하는 새로운 쿼리 언어입니다.', authorId: '1' },
  { id: '102', title: 'React Hooks', content: 'React Hooks는 React 16.8에 도입된 새로운 기능입니다.', authorId: '1' },
  { id: '103', title: 'Vite vs CRA', content: 'Vite와 CRA는 각각 다른 빌드 툴입니다.', authorId: '2' },
];


const typeDefs = `
  type User {
    id: ID!
    username: String!
    age: Int
    posts: [Post]
  }

  type Post {
    id: ID!
    title: String!
    content: String
    author: User
  }

  type Query {
    users: [User]
    posts: [Post]
    user(id: ID!): User
    post(id: ID!): Post
  }

  type Mutation {
    createPost(title: String!, content: String, authorId: ID!): Post
    deletePost(id: ID!): Post
  }

`;


const resolvers = {
  Query: {
    users: () => users,
    posts: () => posts,
    // 두번째 인수로 클라이언트가 보낸 인수가 담겨옴 (예. {id: '1'})
    user: (_, { id }) => users.find(user => user.id === id),
    post: (_, { id }) => posts.find(post => post.id === id) 
  },

  // 중첩 리졸버 정의
  User: {
    // parent는 상위 리졸버(User)의 결과
    posts: (parent) => posts.filter(post => post.authorId === parent.id)
  },

  Post: {
    // parent는 상위 리졸버(Post)의 결과
    author: (parent) => users.find(user => user.id === parent.authorId)
  },

  Mutation: {
    createPost: (_, {title, content, authorId}) => { 
      // 신규 게시글 생성 
      const newPost = {
        id: String(posts.length + 101 + Math.random()),
        title,
        content: content || '(...)',
        authorId
      }

      // DB(배열)에 게시글 추가 
      posts.push(newPost)

      // 생성된 게시글 반환
      return newPost
    },
    deletePost: (_, { id }) => {

      // DB(배열)로부터 해당 id를 가진 게시글 객체의 인덱스 찾기 
      const deletedIndex = posts.findIndex(post => post.id === id)
      
      // splice 활용해서 삭제 
      const deletedPost = posts.splice(deletedIndex, 1)[0]

      // 삭제된 객체 반환
      return deletedPost;

    }
  }

};

async function startServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });
  await server.start();

  const app = express();
  app.use(
    '/graphql',              
    cors(),                  
    express.json(),          
    expressMiddleware(server)
  );
  const PORT = 4000;
  app.listen(PORT, () => {
    console.log(`🚀 GraphQL 서버가 http://localhost:${PORT}/graphql 에서 실행 중입니다.`);
  });
}

startServer();