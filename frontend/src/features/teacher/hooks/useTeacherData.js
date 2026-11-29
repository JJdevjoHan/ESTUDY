import { useEffect, useState } from 'react';
import { fetchTeacherData } from '../services/teacherApi.js';

const EMPTY = {
  SUBJECT_NAMES: [],
  earlyWarningFlags: [],
  performanceGroups: [],
  recentUpdates: [],
};

export default function useTeacherData() {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const result = await fetchTeacherData();
        if (!ignore) setData(result);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
      if (!ignore) setLoading(false);
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, []);

  return { ...data, loading, error };
}