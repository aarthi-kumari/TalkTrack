import { Router, type Request, type Response } from "express";
import crypto from "crypto";

import { attachPrismaUser } from "../middleware/auth";
import { requireApiAuth } from "../middleware/require-api-auth";
import { prisma } from "../lib/prisma";
import { enqueueFinalizeMeeting } from "../queues/finalize.queue";
import { getMeetingMessageHistory } from "../services/meeting-chat";
import { getMeetingTranscriptHistory } from "../services/meeting-transcript";

const router = Router();

router.use(requireApiAuth, attachPrismaUser);

router.get("/room/:roomId", async (req: Request, res: Response) => {
	try {
		const roomId = String(req.params.roomId);

		const meeting = await prisma.meeting.findUnique({
			where: { roomId },
			include: {
				host: {
					select: { id: true, name: true, email: true },
				},
			},
		});

		if (!meeting) {
			return res.status(404).json({ error: "Meeting not found" });
		}

		res.json(meeting);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Failed to fetch meeting" });
	}
});

router.get("/room/:roomId/messages", async (req: Request, res: Response) => {
	try {
		const roomId = String(req.params.roomId);
		const cursor =
			typeof req.query.cursor === "string" ? req.query.cursor : undefined;
		const limit = Math.min(Number(req.query.limit) || 50, 100);

		const meeting = await prisma.meeting.findUnique({
			where: { roomId },
		});

		if (!meeting) {
			return res.status(404).json({ error: "Meeting not found" });
		}

		const { messages, nextCursor } = await getMeetingMessageHistory(
			meeting.id,
			limit,
			cursor,
		);

		res.json({ messages, nextCursor });
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Failed to fetch messages" });
	}
});

router.get("/room/:roomId/transcripts", async (req: Request, res: Response) => {
	try {
		const roomId = String(req.params.roomId);
		const limit = Math.min(Number(req.query.limit) || 100, 200);

		const meeting = await prisma.meeting.findUnique({
			where: { roomId },
		});

		if (!meeting) {
			return res.status(404).json({ error: "Meeting not found" });
		}

		const transcripts = await getMeetingTranscriptHistory(meeting.id, limit);
		res.json({ transcripts });
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Failed to fetch transcripts" });
	}
});

router.patch("/:id/end", async (req: Request, res: Response) => {
	try {
		const id = String(req.params.id);
		const userId = req.dbUser!.id;

		const meeting = await prisma.meeting.findUnique({ where: { id } });

		if (!meeting) {
			return res.status(404).json({ error: "Meeting not found" });
		}

		if (meeting.hostId !== userId) {
			return res.status(403).json({ error: "Only the host can end this meeting" });
		}

		if (meeting.endedAt) {
			return res.json(meeting);
		}

		const updated = await prisma.meeting.update({
			where: { id },
			data: { endedAt: new Date() },
		});

		void enqueueFinalizeMeeting({
			meetingId: updated.id,
			roomId: updated.roomId,
		});

		res.json(updated);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Failed to end meeting" });
	}
});

router.delete("/:id", async (req: Request, res: Response) => {
	try {
		const id = String(req.params.id);
		const userId = req.dbUser!.id;

		const meeting = await prisma.meeting.findUnique({ where: { id } });

		if (!meeting) {
			return res.status(404).json({ error: "Meeting not found" });
		}

		if (meeting.hostId !== userId) {
			return res.status(403).json({ error: "Only the host can delete this meeting" });
		}

		if (!meeting.endedAt) {
			return res.status(400).json({
				error: "End the meeting before deleting it",
			});
		}

		await prisma.$transaction([
			prisma.note.deleteMany({ where: { meetingId: id } }),
			prisma.transcript.deleteMany({ where: { meetingId: id } }),
			prisma.meeting.delete({ where: { id } }),
		]);

		res.json({ deleted: true, id });
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Failed to delete meeting" });
	}
});

router.post("/", async (req: Request, res: Response) => {
	try {
		const { title } = req.body as { title?: string };

		if (!title?.trim()) {
			return res.status(400).json({ error: "title is required" });
		}

		const meeting = await prisma.meeting.create({
			data: {
				title: title.trim(),
				hostId: req.dbUser!.id,
				roomId: crypto.randomUUID(),
			},
		});

		res.status(201).json(meeting);
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: "Failed to create meeting",
		});
	}
});

router.get("/", async (req: Request, res: Response) => {
	try {
		const userId = req.dbUser!.id;

		const meetings = await prisma.meeting.findMany({
			where: {
				OR: [
					{ hostId: userId },
					{ participants: { some: { userId } } },
				],
			},
			orderBy: {
				startedAt: "desc",
			},
			include: {
				host: {
					select: { id: true, name: true, email: true },
				},
				participants: {
					where: { leftAt: null },
					select: { id: true },
				},
				_count: {
					select: { transcripts: true },
				},
			},
		});

		res.json(
			meetings.map(({ participants, _count, ...meeting }) => ({
				...meeting,
				participantCount: participants.length,
				transcriptCount: _count.transcripts,
			})),
		);
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: "Failed to fetch meetings",
		});
	}
});

export default router;
