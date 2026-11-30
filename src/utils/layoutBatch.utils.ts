interface LayoutJob<T> {
    /** Writes that must land before measuring, such as lifting a limit that would hide the answer */
    prepare?: () => void;
    read: () => T;
    write: (measured: T) => void;
}

const pendingJobs = new Set<LayoutJob<unknown>>();

/** Runs every queued job as prepare, then read, then write, so many actions are batched together */
export const flushLayoutJobs = () => {
    const jobs = [...pendingJobs];
    pendingJobs.clear();

    jobs.forEach((job) => job.prepare?.());
    const measurements = jobs.map((job) => job.read());
    jobs.forEach((job, index) => job.write(measurements[index]));
};

/** Queues job to run after current sync task (and returns cancel function for unmount) */
export const scheduleLayoutJob = <T>(job: LayoutJob<T>): (() => void) => {
    const queued: LayoutJob<unknown> = {
        prepare: job.prepare,
        read: job.read,
        write: (measured) => job.write(measured as T),
    };

    if (pendingJobs.size === 0) {
        queueMicrotask(flushLayoutJobs);
    }

    pendingJobs.add(queued);

    return () => {
        pendingJobs.delete(queued);
    };
};
