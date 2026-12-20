import Icon from '../components/Icon.jsx';

export default function ComingSoon({ title, icon }) {
  return (
    <div className="card soon">
      <Icon name={icon} />
      <h3>{title}</h3>
      الشاشة دي لسه بتتبني — شكلها النهائي زي التصميم المعتمد.
    </div>
  );
}
