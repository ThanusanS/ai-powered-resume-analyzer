import { Client, Databases, Storage, Users } from "node-appwrite";

export function createAdminClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_API_KEY!);

  return {
    databases: new Databases(client),
    storage: new Storage(client),
    users: new Users(client),
  };
}

export const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
export const RESUMES_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_RESUMES_COLLECTION_ID!;
export const ANALYSES_COLLECTION = process.env.NEXT_PUBLIC_APPWRITE_ANALYSES_COLLECTION_ID!;
export const STORAGE_BUCKET = process.env.NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID!;
