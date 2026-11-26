import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import JobForm from '../../components/JobForm';
import Spinner from '../../components/Spinner';

// Handles both "post a job" and "edit a job" (when :id is in the URL)
export default function PostJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/jobs/${id}`)
      .then(({ data }) => {
        const j = data.job;
        setInitial({
          ...j,
          requirementsText: (j.requirements || []).join('\n'),
          salaryMin: j.salaryMin ?? '',
          salaryMax: j.salaryMax ?? '',
          deadline: j.deadline ? j.deadline.slice(0, 10) : '',
        });
      })
      .catch((e) => notify.error(errMsg(e)))
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (payload) => {
    setBusy(true);
    try {
      if (id) await api.put(`/jobs/${id}`, payload);
      else await api.post('/jobs', payload);
      notify.success(id ? 'Listing updated' : 'Listing published');
      navigate('/employer');
    } catch (err) {
      notify.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;
  return (
    <>
      <h1>{id ? 'Edit job listing' : 'Post a job'}</h1>
      <JobForm initial={initial || undefined} onSubmit={submit} submitting={busy} submitLabel={id ? 'Save changes' : 'Publish listing'} />
    </>
  );
}
