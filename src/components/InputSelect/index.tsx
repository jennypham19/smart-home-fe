import React from 'react';



import { Chip, CircularProgress, FormControl, FormHelperText, InputLabel, ListSubheader, MenuItem, Select, SelectChangeEvent, SelectProps, SxProps, Theme } from '@mui/material';
import { ArrowDropDown, ArrowDropUp, Clear } from '@mui/icons-material';
import { log } from 'console';
import { C, COLORS } from '@/constants/colors';





export interface Option {
  label: string;
  value: string | number;
  icon?: React.ReactNode | React.ComponentType<any>;
}

export interface OptionGroup {
  label: string;
  options: Option[];
}

interface InputSelectProps {
  name: string;
  label: string;
  value: null | string | number | (string | number)[];
  onChange: (name: string, value: any) => void;
  options?: any[]; // dùng khi không group
  optionGroups?: OptionGroup[]; // dùng khi có group
  transformOptions?: (data: any[]) => Option[] | OptionGroup[];
  placeholder?: string;
  error?: boolean;
  helperText?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  multiple?: boolean;
  loading?:boolean;
  sx?: SxProps<Theme>;
  MenuProps?: SelectProps["MenuProps"];
  title?: string,
  loadingTitle?: string,
  renderChips?: boolean, // hiển thị selected dưới dạng Chip
  margin?: any,
  onLoadData?: () => void
}

const InputSelect: React.FC<InputSelectProps> = ({
  name,
  label,
  value,
  onChange,
  options = [],
  optionGroups,
  transformOptions,
  placeholder,
  error = false,
  helperText,
  required = false,
  disabled = false,
  fullWidth = true,
  multiple = false,
  loading=false,
  sx = {},
  MenuProps = undefined,
  title,
  loadingTitle,
  renderChips = false, // default = text
  margin,
  onLoadData
}) => {
  const [open, setOpen] = React.useState(false);
  const handleChange = (event: SelectChangeEvent<typeof value>) => {
    const selectedValue = multiple ? event.target.value : event.target.value;
    onChange(name, selectedValue);
  };

  const handleClear = () => {
    onChange(name, multiple ? [] : null);
     onLoadData && onLoadData()
  }

  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== null && value !== undefined && value !== '';

  // Có label -> chế độ floating label (click đẩy label lên viền).
  // Không có label -> chế độ placeholder bên trong như cũ.
  const floating = !!label;

  
  const finalOptions = React.useMemo(() => {
    if (transformOptions) return transformOptions(options);
    if (optionGroups) return optionGroups;
    return options;
  }, [options, optionGroups, transformOptions]);

  //Hàm render icon linh hoạt
  const renderIcon = (icon?: React.ReactNode | React.ComponentType<any>) => {
    if(!icon) return null;
    if(React.isValidElement(icon)) {
      // Nếu là JSX element, icon: <EventIcon color="error" />
      return React.cloneElement(icon as React.ReactElement, {
        style: { marginRight: 8, ...(icon.props.style || {})},
      });
    }

    if(typeof icon === 'function') {
      // Nếu là component function/class, icon: EventIcon
      const IconComp = icon as React.ComponentType<any>;
      return <IconComp style={{ marginRight: 8 }} fontSize="small"/>
    }

    return null;
  }

  const renderOptions = () => {
    if ( Array.isArray(finalOptions) && finalOptions.length > 0 && finalOptions[0] && 'options' in finalOptions[0]) {
      return (finalOptions as OptionGroup[]).map((group, i) => [
        <ListSubheader key={`group-${i}`}>{group.label}</ListSubheader>,
        ...group.options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {renderIcon(option.icon)}
            {option.label}
          </MenuItem>
        )),
      ]);
    }
    
    if (loading) {
      return (
        <MenuItem disabled>
          <CircularProgress size={20} />
          &nbsp; {loadingTitle}
        </MenuItem>
      );
    }

    if ((finalOptions as Option[]).length > 0) {
      return (finalOptions as Option[]).map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {renderIcon(option.icon)}
          {option.label}
        </MenuItem>
      ));
    }
    
    return <MenuItem sx={{ fontSize: '14px'}} disabled>{title}</MenuItem>;
    
  };

  const getSelectedLabel = () => {
    const allOptions = Array.isArray(finalOptions) && finalOptions[0] && 'options' in finalOptions[0]
      ? (finalOptions as OptionGroup[]).flatMap((g) => g.options)
      : (finalOptions as Option[]);

    if (multiple && Array.isArray(value)) {
      if(renderChips){
        return (
          value.map((val) => {
            const opt = allOptions.find((o) => o.value === val);
            return (
              <Chip
                key={val}
                label={opt?.label || val}
                size="small"
                onDelete={() =>
                  onChange(
                    name,
                    (value as (string | number)[]).filter((s) => s !== val)
                  )
                }
              />
            );
          })
        )
      }else{
        return value
        .map((v) => allOptions.find((o) => o.value === v)?.label || v)
        .join(', ');
      }
    }
    return allOptions.find((o) => o.value === value)?.label || '';
  };

  return (
    <FormControl
      fullWidth={fullWidth}
      required={required}
      disabled={disabled}
      error={error}
      margin={margin}
      sx={{
        '& .MuiOutlinedInput-notchedOutline': {
          border: '1px solid rgb(53, 50, 50)',
          borderRadius: '8px',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          border: "1px solid rgb(53, 50, 50)",
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          border: '1px solid rgb(53, 50, 50)',
        },
        // Màu value đã chọn
        '& .MuiSelect-select': {
            color: hasValue ? '#fff' : '#aaa',
        },
        
        ...sx,
      }}
    >
      {/* Có label -> dùng floating label chuẩn MUI (click sẽ đẩy label lên viền) */}
      {floating && (
        <InputLabel
          id={`${name}-label`}
          sx={{ fontSize: '14px', color: C.textMuted, '&.Mui-focused': { color: C.text } }}
        >
          {label}
        </InputLabel>
      )}
      <Select
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        displayEmpty={!floating}
        labelId={floating ? `${name}-label` : undefined}
        label={floating ? label : undefined}
        id={`${name}-select`}
        name={name}
        value={multiple ? (Array.isArray(value) ? value : value ? [value] : []) : value}
        onChange={handleChange}
        multiple={multiple}
        IconComponent={() => {
          const iconSx = {
              cursor: 'pointer',
              mr: 1,
              color: '#fff',
              '&:hover': {
                  color: '#fff',
              },
          };
          return (
          hasValue && !disabled ? (
            <Clear
              fontSize="small"
              sx={iconSx}
              onMouseDown={(e) => {
                e.stopPropagation(); // không mở menu
                handleClear();
              }}
            />
          ) : open ? (
            <ArrowDropUp
              fontSize="small"
              sx={iconSx}
              onMouseUp={(e) => {
                setOpen(false)
              }}
            />
          ) : (
            <ArrowDropDown
              fontSize="small"
              sx={iconSx}
              onMouseDown={(e) => {
                setOpen(true)
              }}
            />
          )
        )
        }}
        MenuProps={MenuProps}
        renderValue={(selected) => {
            const isEmpty = multiple
              ? !Array.isArray(selected) || selected.length === 0
              : selected === null || selected === undefined || selected === '';
          if (isEmpty) {
            // Floating mode: để trống cho label tự nổi lên; placeholder mode: hiện placeholder
            return floating ? <span /> : <span style={{ color: C.textMuted }}>{placeholder}</span>;
          }

          return getSelectedLabel();
        }}
      >
        {renderOptions()}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

export default InputSelect;