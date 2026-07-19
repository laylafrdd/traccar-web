import { useRef, useState } from 'react';
import { Button, ButtonGroup, Menu, MenuItem, Typography } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const SplitButton = ({
  fullWidth,
  variant,
  color,
  disabled,
  onClick,
  options,
  selected,
  setSelected,
  className,
  style,
  endIcon,
  sx,
}) => {
  const anchorRef = useRef();
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  return (
    <>
      <ButtonGroup
        fullWidth={fullWidth}
        variant={variant}
        color={color}
        ref={anchorRef}
        className={className}
        style={style}
        sx={sx}
        disableElevation
      >
        <Button
          disabled={disabled}
          onClick={() => onClick(selected)}
          endIcon={endIcon}
          sx={{ height: '100%' }}
        >
          <Typography
            variant="button"
            noWrap
            sx={{ fontFamily: 'inherit', fontWeight: 'inherit', letterSpacing: 'inherit' }}
          >
            {options[selected]}
          </Typography>
        </Button>
        <Button
          fullWidth={false}
          size="small"
          onClick={() => setMenuAnchorEl(anchorRef.current)}
          sx={{ height: '100%' }}
        >
          <ArrowDropDownIcon />
        </Button>
      </ButtonGroup>
      <Menu
        open={!!menuAnchorEl}
        anchorEl={menuAnchorEl}
        onClose={() => setMenuAnchorEl(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
      >
        {Object.entries(options).map(([key, value]) => (
          <MenuItem
            key={key}
            onClick={() => {
              setSelected(key);
              setMenuAnchorEl(null);
            }}
          >
            {value}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default SplitButton;
