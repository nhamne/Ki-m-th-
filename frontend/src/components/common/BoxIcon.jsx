import 'boxicons';

const BoxIcon = ({ name = 'book', type = 'regular', size = 'md', className = '' }) => {
  const sizeMap = {
    xs: '16px',
    sm: '20px',
    md: '24px',
    lg: '32px',
    xl: '40px',
  };

  const iconType = type === 'solid' ? 's' : 'r'; // s for solid, r for regular

  return (
    <box-icon
      name={name}
      type={iconType}
      size={sizeMap[size]}
      class={className}
    />
  );
};

export default BoxIcon;
