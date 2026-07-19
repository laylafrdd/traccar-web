import { FormControl, MenuItem, Select, Typography } from '@mui/material';
import { useTranslation } from '../../common/components/LocalizationProvider';
import useReportStyles from '../common/useReportStyles';

const ColumnSelect = ({ columns, setColumns, columnsArray, rawValues, disabled }) => {
  const { classes } = useReportStyles();
  const t = useTranslation();

  return (
    <div className={classes.filterItem}>
      <Typography
        sx={{ fontSize: '0.75rem', fontWeight: 700, mb: 1, letterSpacing: '0.05em', color: '#333' }}
      >
        {t('sharedColumns').toUpperCase()}
      </Typography>
      <FormControl fullWidth size="small">
        <Select
          value={columns}
          size="small"
          onChange={(e) => setColumns(e.target.value)}
          multiple
          disabled={disabled}
          sx={{
            backgroundColor: '#f5f7f5',
            borderRadius: '4px',
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
          }}
        >
          {columnsArray.map(([key, string]) => (
            <MenuItem key={key} value={key}>
              {rawValues ? string : t(string)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );
};

export default ColumnSelect;
