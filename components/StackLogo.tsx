export default function StackLogo({ name, alt = '' }: { name: string; alt?: string }) {
  const file = name === 'Next.js' ? 'nextdotjs' : name.toLowerCase();
  return <img className="stack-logo" src={'/assets/stack/' + file + '.svg'} width="22" height="22" alt={alt} loading="lazy" />;
}
