import { Client, Account, Databases, Storage, OAuthProvider } from "appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { OAuthProvider };
export { client };

export const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
export const RESUMES_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_RESUMES_COLLECTION_ID!;
export const ANALYSES_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_ANALYSES_COLLECTION_ID!;
export const STORAGE_BUCKET = process.env.NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID!;
