/** Template dipasang ulang di setiap perpindahan halaman, jadi transisinya terulang. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
