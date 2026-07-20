import { useState } from 'react';
import { Box, Table, TableHead, TableRow, TableCell, TableBody, Paper } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useNavigate, useParams } from 'react-router-dom';
import { useAsyncTask } from '../reactHelper';
import { useTranslation } from '../common/components/LocalizationProvider';
import PositionValue from '../common/components/PositionValue';
import usePositionAttributes from '../common/attributes/usePositionAttributes';
import fetchOrThrow from '../common/util/fetchOrThrow';
import Header from '../main/Header';

const useStyles = makeStyles()(() => ({
  root: {
    backgroundColor: '#ffffff',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1300,
    display: 'flex',
    flexDirection: 'column',
    animation: 'slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    '@keyframes slideIn': {
      '0%': { transform: 'translateX(100%)', opacity: 0 },
      '100%': { transform: 'translateX(0)', opacity: 1 },
    },
  },
  content: {
    overflow: 'auto',
    padding: '20px',
    flex: 1,
    marginTop: '70px',
    '@media (max-width: 900px)': {
      padding: '10px',
    },
  },
  tablePaper: {
    borderRadius: '10px',
    boxShadow: 'none',
    border: 'none',
    overflow: 'hidden',
  },
  table: {
    minWidth: '100%',
    '@media (min-width: 900px)': {
      minWidth: 650,
    },
  },
  headRow: {
    backgroundColor: '#104437',
  },
  headCell: {
    color: '#ffffff',
    fontWeight: 500,
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    padding: '12px 16px',
    textAlign: 'center',
    borderBottom: 'none',
    fontFamily: 'Poppins',
    whiteSpace: 'nowrap',
  },
  cell: {
    textAlign: 'center',
    fontSize: '0.75rem',
    color: '#1a1a1a',
    padding: '12px 8px',
    borderBottom: '1px solid #f0f0f0',
    fontFamily: 'Poppins',
    wordBreak: 'break-all',
  },
  nameCell: {
    textAlign: 'center',
    fontSize: '0.7rem',
    color: '#1a1a1a',
    padding: '12px 8px',
    borderBottom: '1px solid #f0f0f0',
    fontFamily: 'Poppins',
    fontWeight: 600,
    backgroundColor: '#fafafa',
  },
}));

const PositionPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const t = useTranslation();

  const positionAttributes = usePositionAttributes(t);

  const { id } = useParams();

  const [item, setItem] = useState();

  useAsyncTask(
    async ({ signal }) => {
      if (id) {
        const response = await fetchOrThrow(`/api/positions?id=${id}`, { signal });
        const positions = await response.json();
        if (positions.length > 0) {
          setItem(positions[0]);
        }
      }
    },
    [id],
  );

  return (
    <div className={classes.root}>
      {/* AUTOTRACK Header */}
      <Header onBack={() => navigate(-1)} />

      {/* Content */}
      <Box className={classes.content}>
        <Paper className={classes.tablePaper}>
          <Table className={classes.table}>
            <TableHead>
              <TableRow className={classes.headRow}>
                <TableCell className={classes.headCell}>Atribut</TableCell>
                <TableCell className={classes.headCell}>Name</TableCell>
                <TableCell className={classes.headCell}>Value</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {item &&
                Object.getOwnPropertyNames(item)
                  .filter((it) => it !== 'attributes')
                  .map((property) => (
                    <TableRow key={property}>
                      <TableCell className={classes.cell}>{property}</TableCell>
                      <TableCell className={classes.nameCell}>
                        {positionAttributes[property]?.name || '-'}
                      </TableCell>
                      <TableCell className={classes.cell}>
                        <PositionValue position={item} property={property} />
                      </TableCell>
                    </TableRow>
                  ))}
              {item &&
                Object.getOwnPropertyNames(item.attributes).map((attribute) => (
                  <TableRow key={attribute}>
                    <TableCell className={classes.cell}>{attribute}</TableCell>
                    <TableCell className={classes.nameCell}>
                      {positionAttributes[attribute]?.name || '-'}
                    </TableCell>
                    <TableCell className={classes.cell}>
                      <PositionValue position={item} attribute={attribute} />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </Paper>
      </Box>
    </div>
  );
};

export default PositionPage;
