import { describe, expect, it, vi } from "vitest";

import { flushLayoutJobs, scheduleLayoutJob } from "./layoutBatch.utils";

describe("Utils / layoutBatch", () => {
    it("should run all prepares, then all reads, then all writes", () => {
        const calls: string[] = [];
        const job = (name: string) =>
            scheduleLayoutJob({
                prepare: () => calls.push(`prepare ${name}`),
                read: () => {
                    calls.push(`read ${name}`);
                    return name;
                },
                write: (measured) => calls.push(`write ${measured}`),
            });

        job("mockJob1");
        job("mockJob2");
        flushLayoutJobs();

        expect(calls).toEqual([
            "prepare mockJob1",
            "prepare mockJob2",
            "read mockJob1",
            "read mockJob2",
            "write mockJob1",
            "write mockJob2",
        ]);
    });

    it("should flush on its own at the end of the task", async () => {
        const write = vi.fn();

        scheduleLayoutJob({ read: () => 5, write });

        expect(write).not.toHaveBeenCalled();

        await Promise.resolve();

        expect(write).toHaveBeenCalledWith(5);
    });

    it("should skip job that was cancelled before the flush", () => {
        const write = vi.fn();

        const cancel = scheduleLayoutJob({ read: () => 1, write });
        cancel();
        flushLayoutJobs();

        expect(write).not.toHaveBeenCalled();
    });

    it("should run job once and queue new ones separately", () => {
        const write = vi.fn();

        scheduleLayoutJob({ read: () => 1, write });
        flushLayoutJobs();
        flushLayoutJobs();

        expect(write).toHaveBeenCalledOnce();

        scheduleLayoutJob({ read: () => 2, write });
        flushLayoutJobs();

        expect(write).toHaveBeenLastCalledWith(2);
    });
});
