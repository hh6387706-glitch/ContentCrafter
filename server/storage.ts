import { type User, type InsertUser, type ScrapedContent, type InsertScrapedContent, type Import, type InsertImport } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createScrapedContent(content: InsertScrapedContent): Promise<ScrapedContent>;
  getScrapedContent(id: string): Promise<ScrapedContent | undefined>;
  getScrapedContentByUrl(url: string): Promise<ScrapedContent | undefined>;
  getAllScrapedContent(): Promise<ScrapedContent[]>;
  
  createImport(importData: InsertImport): Promise<Import>;
  getImport(id: string): Promise<Import | undefined>;
  getAllImports(): Promise<Import[]>;
  deleteImport(id: string): Promise<boolean>;
  getImportsByScrapedContentId(scrapedContentId: string): Promise<Import[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private scrapedContent: Map<string, ScrapedContent>;
  private imports: Map<string, Import>;

  constructor() {
    this.users = new Map();
    this.scrapedContent = new Map();
    this.imports = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createScrapedContent(content: InsertScrapedContent): Promise<ScrapedContent> {
    const id = randomUUID();
    const scrapedContent: ScrapedContent = {
      ...content,
      id,
      scrapedAt: new Date(),
    };
    this.scrapedContent.set(id, scrapedContent);
    return scrapedContent;
  }

  async getScrapedContent(id: string): Promise<ScrapedContent | undefined> {
    return this.scrapedContent.get(id);
  }

  async getScrapedContentByUrl(url: string): Promise<ScrapedContent | undefined> {
    return Array.from(this.scrapedContent.values()).find(
      (content) => content.url === url,
    );
  }

  async getAllScrapedContent(): Promise<ScrapedContent[]> {
    return Array.from(this.scrapedContent.values())
      .sort((a, b) => (b.scrapedAt?.getTime() || 0) - (a.scrapedAt?.getTime() || 0));
  }

  async createImport(importData: InsertImport): Promise<Import> {
    const id = randomUUID();
    const importRecord: Import = {
      ...importData,
      id,
      importedAt: new Date(),
    };
    this.imports.set(id, importRecord);
    return importRecord;
  }

  async getImport(id: string): Promise<Import | undefined> {
    return this.imports.get(id);
  }

  async getAllImports(): Promise<Import[]> {
    return Array.from(this.imports.values())
      .sort((a, b) => (b.importedAt?.getTime() || 0) - (a.importedAt?.getTime() || 0));
  }

  async deleteImport(id: string): Promise<boolean> {
    return this.imports.delete(id);
  }

  async getImportsByScrapedContentId(scrapedContentId: string): Promise<Import[]> {
    return Array.from(this.imports.values()).filter(
      (importRecord) => importRecord.scrapedContentId === scrapedContentId,
    );
  }
}

export const storage = new MemStorage();
