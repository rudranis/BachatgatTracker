import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertGroupSchema, insertTransactionSchema } from "@shared/schema";

export function registerRoutes(app: Express): Server {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);

  // Group routes
  app.post("/api/groups", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const validatedData = insertGroupSchema.parse(req.body);
      const group = await storage.createGroup({
        ...validatedData,
        adminId: req.user!.id,
      });

      res.status(201).json(group);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/groups", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const groups = await storage.getGroupsByUser(req.user!.id);
      res.json(groups);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/groups/:id", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const group = await storage.getGroupById(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      // Check if user is member of the group
      const isMember = group.members.some(member => member.userId === req.user!.id);
      if (!isMember) {
        return res.status(403).json({ message: "Not a member of this group" });
      }

      // Add user's contribution to the response
      const userContribution = await storage.getUserContributionToGroup(req.user!.id, group.id);
      group.userContribution = userContribution.toString();

      res.json(group);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/groups/:id/join", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const group = await storage.getGroupById(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      // Check if user is already a member
      const isMember = group.members.some(member => member.userId === req.user!.id);
      if (isMember) {
        return res.status(400).json({ message: "Already a member of this group" });
      }

      await storage.joinGroup(req.params.id, req.user!.id);
      res.status(200).json({ message: "Successfully joined group" });
    } catch (error) {
      next(error);
    }
  });

  // Transaction routes
  app.post("/api/transactions", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const validatedData = insertTransactionSchema.parse(req.body);
      
      // Verify user is member of the group
      const group = await storage.getGroupById(validatedData.groupId);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      const isMember = group.members.some(member => member.userId === req.user!.id);
      if (!isMember) {
        return res.status(403).json({ message: "Not a member of this group" });
      }

      const transaction = await storage.createTransaction({
        ...validatedData,
        userId: req.user!.id,
      });

      res.status(201).json(transaction);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/groups/:id/transactions", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Verify user is member of the group
      const group = await storage.getGroupById(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      const isMember = group.members.some(member => member.userId === req.user!.id);
      if (!isMember) {
        return res.status(403).json({ message: "Not a member of this group" });
      }

      const transactions = await storage.getTransactionsByGroup(req.params.id);
      res.json(transactions);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/transactions", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const transactions = await storage.getTransactionsByUser(req.user!.id);
      res.json(transactions);
    } catch (error) {
      next(error);
    }
  });

  // Balance routes
  app.get("/api/balance", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const balance = await storage.getUserBalance(req.user!.id);
      res.json({ balance });
    } catch (error) {
      next(error);
    }
  });

  // Group invitation route
  app.post("/api/groups/:id/invite", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const group = await storage.getGroupById(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      // Check if user is admin of the group
      if (group.adminId !== req.user!.id) {
        return res.status(403).json({ message: "Only group admin can invite members" });
      }

      // For now, just return success - in a real app, you'd send an email
      res.json({ message: "Invitation sent successfully", email });
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
