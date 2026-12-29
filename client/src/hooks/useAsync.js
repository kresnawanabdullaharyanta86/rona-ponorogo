import { useEffect, useState } from 'react';

export default function useAsync(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    setState({ data: null, loading: true, error: '' });
    loader()
      .then(data => active && setState({ data, loading: false, error: '' }))
      .catch(error => active && setState({
        data: null, loading: false,
        error: error.response?.data?.message || error.message || 'Terjadi kesalahan.'
      }));
    return () => { active = false; };
  // Dependencies are supplied by the caller for this reusable data hook.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  return state;
}
