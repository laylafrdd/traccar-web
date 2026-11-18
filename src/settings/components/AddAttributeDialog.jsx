import { useState, useMemo } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Autocomplete,
  Typography,
} from '@mui/material';

import { createFilterOptions } from '@mui/material/useAutocomplete';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from '../../common/components/LocalizationProvider';

const useStyles = makeStyles()((theme) => ({
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
    paddingBottom: theme.spacing(1),
    paddingTop: theme.spacing(3),
  },
}));

const AddAttributeDialog = ({ open, onResult, definitions }) => {
  const { classes } = useStyles();
  const t = useTranslation();

  const filter = createFilterOptions({
    stringify: (option) =>
      typeof option === 'object' ? `${option.name} ${option.key || ''}` : option,
  });

  const options = useMemo(
    () =>
      Object.entries(definitions)
        .map(([key, value]) => ({
          key,
          name: value.name || key,
          type: value.type,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [definitions],
  );

  const [key, setKey] = useState();
  const [type, setType] = useState('string');

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: '12px',
          backgroundImage: 'none',
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#1a1d1c' : '#fff'),
        },
      }}
    >
      <DialogContent className={classes.details} sx={{ pt: 4, px: 3 }}>
        <Autocomplete
          freeSolo
          onChange={(_, option) => {
            setKey(
              option && typeof option === 'object' ? (option.key ?? option.inputValue) : option,
            );
            if (option && (option.type || option.inputValue)) {
              setType(option.type);
            }
          }}
          filterOptions={(options, params) => {
            const filtered = filter(options, params);
            if (
              params.inputValue &&
              !options.some((x) => (typeof x === 'object' ? x.key : x) === params.inputValue)
            ) {
              filtered.push({
                inputValue: params.inputValue,
                name: `${t('sharedAdd')} "${params.inputValue}"`,
              });
            }
            return filtered;
          }}
          options={options}
          getOptionLabel={(option) =>
            option && typeof option === 'object' ? option.inputValue || option.name : option
          }
          renderOption={(props, option) => (
            <li {...props}>
              <Typography sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                {option.name || option}
              </Typography>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label={t('sharedAttribute')}
              slotProps={{
                ...params.slotProps,
                inputLabel: {
                  ...params.slotProps?.inputLabel,
                  sx: { fontFamily: 'Poppins', fontSize: '0.9rem' },
                },
              }}
              inputProps={{
                ...params.inputProps,
                sx: { fontFamily: 'Poppins', fontSize: '0.9rem' },
              }}
            />
          )}
        />
        <FormControl fullWidth disabled={key in definitions} sx={{ mt: 2 }}>
          <InputLabel sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
            {t('sharedType')}
          </InputLabel>
          <Select
            label={t('sharedType')}
            value={type || 'string'}
            onChange={(e) => setType(e.target.value)}
            sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}
          >
            <MenuItem value="string" sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
              {t('sharedTypeString')}
            </MenuItem>
            <MenuItem value="number" sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
              {t('sharedTypeNumber')}
            </MenuItem>
            <MenuItem value="boolean" sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
              {t('sharedTypeBoolean')}
            </MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions
        sx={{
          p: 3,
          pt: 1,
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#1a1d1c' : '#fff'),
        }}
      >
        <Button
          onClick={() => onResult(null)}
          sx={{
            textTransform: 'none',
            fontFamily: 'Poppins',
            fontWeight: 500,
            color: (theme) => (theme.palette.mode === 'dark' ? '#aaa' : '#666'),
          }}
        >
          {t('sharedCancel')}
        </Button>
        <Button
          variant="contained"
          disabled={!key}
          onClick={() => onResult({ key, type })}
          sx={{
            background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
            '&:hover': {
              background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
            },
            borderRadius: '8px',
            textTransform: 'none',
            fontFamily: 'Poppins',
            fontWeight: 600,
            px: 3,
          }}
        >
          {t('sharedAdd')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddAttributeDialog;
