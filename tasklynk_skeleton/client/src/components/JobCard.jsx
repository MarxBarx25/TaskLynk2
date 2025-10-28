import React from 'react';
export default function JobCard({job}){ return <div>{job?.title || 'Job card'}</div>; }
