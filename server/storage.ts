import { users, groups, groupMembers, transactions, type User, type InsertUser, type Group, type InsertGroup, type GroupMember, type Transaction, type InsertTransaction, type GroupWithMembers, type TransactionWithUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  
  createGroup(insertGroup: InsertGroup & { adminId: string }): Promise<Group>;
  getGroupsByUser(userId: string): Promise<GroupWithMembers[]>;
  getGroupById(groupId: string): Promise<GroupWithMembers | undefined>;
  joinGroup(groupId: string, userId: string): Promise<void>;
  
  createTransaction(insertTransaction: InsertTransaction & { userId: string }): Promise<Transaction>;
  getTransactionsByGroup(groupId: string): Promise<TransactionWithUser[]>;
  getTransactionsByUser(userId: string): Promise<TransactionWithUser[]>;
  getUserBalance(userId: string): Promise<number>;
  getGroupBalance(groupId: string): Promise<number>;
  getUserContributionToGroup(userId: string, groupId: string): Promise<number>;
  
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Since our schema uses email as the unique identifier, we'll search by email
    const [user] = await db.select().from(users).where(eq(users.email, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createGroup(insertGroup: InsertGroup & { adminId: string }): Promise<Group> {
    const [group] = await db
      .insert(groups)
      .values(insertGroup)
      .returning();
    
    // Add admin as first member
    await db.insert(groupMembers).values({
      groupId: group.id,
      userId: insertGroup.adminId,
    });
    
    return group;
  }

  async getGroupsByUser(userId: string): Promise<GroupWithMembers[]> {
    const userGroups = await db
      .select({
        group: groups,
        membership: groupMembers,
      })
      .from(groupMembers)
      .innerJoin(groups, eq(groupMembers.groupId, groups.id))
      .where(eq(groupMembers.userId, userId));

    const groupsWithDetails = await Promise.all(
      userGroups.map(async ({ group }) => {
        const members = await db
          .select({
            groupMember: groupMembers,
            user: {
              id: users.id,
              name: users.name,
              email: users.email,
            },
          })
          .from(groupMembers)
          .innerJoin(users, eq(groupMembers.userId, users.id))
          .where(eq(groupMembers.groupId, group.id));

        const totalBalance = await this.getGroupBalance(group.id);
        const userContribution = await this.getUserContributionToGroup(userId, group.id);

        return {
          ...group,
          members: members.map(({ groupMember, user }) => ({
            ...groupMember,
            user,
          })),
          memberCount: members.length,
          totalBalance: totalBalance.toString(),
          userContribution: userContribution.toString(),
        };
      })
    );

    return groupsWithDetails;
  }

  async getGroupById(groupId: string): Promise<GroupWithMembers | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
    if (!group) return undefined;

    const members = await db
      .select({
        groupMember: groupMembers,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(eq(groupMembers.groupId, groupId));

    const totalBalance = await this.getGroupBalance(groupId);

    return {
      ...group,
      members: members.map(({ groupMember, user }) => ({
        ...groupMember,
        user,
      })),
      memberCount: members.length,
      totalBalance: totalBalance.toString(),
      userContribution: "0", // Will be calculated per user request
    };
  }

  async joinGroup(groupId: string, userId: string): Promise<void> {
    await db.insert(groupMembers).values({
      groupId,
      userId,
    });
  }

  async createTransaction(insertTransaction: InsertTransaction & { userId: string }): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getTransactionsByGroup(groupId: string): Promise<TransactionWithUser[]> {
    const groupTransactions = await db
      .select({
        transaction: transactions,
        user: {
          id: users.id,
          name: users.name,
        },
      })
      .from(transactions)
      .innerJoin(users, eq(transactions.userId, users.id))
      .where(eq(transactions.groupId, groupId))
      .orderBy(desc(transactions.date));

    return groupTransactions.map(({ transaction, user }) => ({
      ...transaction,
      user,
    }));
  }

  async getTransactionsByUser(userId: string): Promise<TransactionWithUser[]> {
    const userTransactions = await db
      .select({
        transaction: transactions,
        user: {
          id: users.id,
          name: users.name,
        },
      })
      .from(transactions)
      .innerJoin(users, eq(transactions.userId, users.id))
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.date));

    return userTransactions.map(({ transaction, user }) => ({
      ...transaction,
      user,
    }));
  }

  async getUserBalance(userId: string): Promise<number> {
    const [result] = await db
      .select({
        balance: sql<number>`
          COALESCE(
            SUM(CASE WHEN type = 'credit' THEN amount::numeric ELSE -amount::numeric END), 
            0
          )
        `.as('balance'),
      })
      .from(transactions)
      .where(eq(transactions.userId, userId));

    return Number(result.balance) || 0;
  }

  async getGroupBalance(groupId: string): Promise<number> {
    const [result] = await db
      .select({
        balance: sql<number>`
          COALESCE(
            SUM(CASE WHEN type = 'credit' THEN amount::numeric ELSE -amount::numeric END), 
            0
          )
        `.as('balance'),
      })
      .from(transactions)
      .where(eq(transactions.groupId, groupId));

    return Number(result.balance) || 0;
  }

  async getUserContributionToGroup(userId: string, groupId: string): Promise<number> {
    const [result] = await db
      .select({
        contribution: sql<number>`
          COALESCE(
            SUM(CASE WHEN type = 'credit' THEN amount::numeric ELSE -amount::numeric END), 
            0
          )
        `.as('contribution'),
      })
      .from(transactions)
      .where(and(eq(transactions.userId, userId), eq(transactions.groupId, groupId)));

    return Number(result.contribution) || 0;
  }
}

export const storage = new DatabaseStorage();
