import React, { createContext, useContext, useState } from 'react';

const JobContext = createContext();

export const useJobContext = () => useContext(JobContext);

export const JobProvider = ({ children }) => {
    const [localJobs, setLocalJobs] = useState([]);

    const addLocalJob = (job) => {
        setLocalJobs(prev => [job, ...prev]);
    };

    const updateLocalJob = (job) => {
        setLocalJobs(prev => prev.map(j => (j.job_listing_id === job.job_listing_id ? job : j)));
    };

    const removeLocalJob = (jobId) => {
        setLocalJobs(prev => prev.filter(j => j.job_listing_id !== jobId));
    };

    return (
        <JobContext.Provider value={{ localJobs, addLocalJob, updateLocalJob, removeLocalJob }}>
            {children}
        </JobContext.Provider>
    );
};
