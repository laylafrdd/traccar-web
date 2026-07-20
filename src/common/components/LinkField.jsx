import { Autocomplete, Snackbar, TextField } from '@mui/material';
import { useState } from 'react';
import { useCatchCallback, useAsyncTask } from '../../reactHelper';
import { snackBarDurationShortMs } from '../util/duration';
import { useTranslation } from './LocalizationProvider';
import fetchOrThrow from '../util/fetchOrThrow';

const defaultTitleGetter = (item) => item.name;

const LinkField = ({
  label,
  endpointAll,
  endpointLinked,
  baseId,
  keyBase,
  keyLink,
  keyGetter = (item) => item.id,
  titleGetter = defaultTitleGetter,
  sx,
}) => {
  const t = useTranslation();
  const [active, setActive] = useState(false);
  const [items, setItems] = useState();
  const [linked, setLinked] = useState();
  const [updated, setUpdated] = useState(false);

  useAsyncTask(
    async ({ signal }) => {
      if (active) {
        const response = await fetchOrThrow(endpointAll, { signal });
        setItems(await response.json());
      }
    },
    [active, endpointAll],
  );

  useAsyncTask(
    async ({ signal }) => {
      if (active) {
        const response = await fetchOrThrow(endpointLinked, { signal });
        setLinked(await response.json());
      }
    },
    [active, endpointLinked],
  );

  const onChange = useCatchCallback(
    async (value) => {
      const createBody = (linkId) => ({ [keyBase]: baseId, [keyLink]: linkId });
      const oldValue = (linked || []).map((it) => keyGetter(it));
      const newValue = value.map((it) => keyGetter(it));
      if (!newValue.find((it) => it < 0)) {
        const results = [];
        newValue
          .filter((it) => !oldValue.includes(it))
          .forEach((added) => {
            results.push(
              fetchOrThrow('/api/permissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(createBody(added)),
              }),
            );
          });
        oldValue
          .filter((it) => !newValue.includes(it))
          .forEach((removed) => {
            results.push(
              fetchOrThrow('/api/permissions', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(createBody(removed)),
              }),
            );
          });
        await Promise.all(results);
        setUpdated(results.length > 0);
        setLinked(value);
      }
    },
    // keyGetter is a prop function (default recreated each render); it is read only inside this
    // event callback so staleness is harmless, and adding it would churn the callback identity.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
    [linked, baseId, keyBase, keyLink],
  );

  return (
    <>
      <Autocomplete
        size="small"
        loading={active && !items}
        isOptionEqualToValue={(i1, i2) => i1.id === i2.id}
        options={items || []}
        getOptionLabel={(item) => titleGetter(item)}
        slotProps={{ chip: { size: 'small' } }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            placeholder={!active ? t('reportShow') : null}
            onFocus={() => setActive(true)}
            slotProps={{
              ...params.slotProps,
              inputLabel: {
                ...params.slotProps?.inputLabel,
                shrink: !active || params.slotProps?.inputLabel?.shrink,
                sx: { fontFamily: 'Poppins', fontSize: '0.9rem' },
              },
            }}
            sx={{
              ...sx,
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins',
                fontSize: '0.9rem',
              },
            }}
          />
        )}
        value={(items && linked) || []}
        onChange={(_, value) => onChange(value)}
        sx={{
          '& .MuiAutocomplete-tag': {
            fontFamily: 'Poppins',
            fontSize: '0.8rem',
            fontWeight: 500,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(18, 150, 97, 0.1)',
            color: (theme) => (theme.palette.mode === 'dark' ? '#22C55E' : '#104437'),
            border: '1px solid',
            borderColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(18, 150, 97, 0.2)',
          },
        }}
        multiple
      />
      <Snackbar
        open={Boolean(updated)}
        onClose={() => setUpdated(false)}
        autoHideDuration={snackBarDurationShortMs}
        message={t('sharedSaved')}
      />
    </>
  );
};

export default LinkField;
