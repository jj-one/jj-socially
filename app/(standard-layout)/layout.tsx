import Sidebar from "./_components/sidebar";


export default function StandardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="hidden lg:block lg:col-span-3">
                <Sidebar />
            </div>

            <div className="lg:col-span-9">
                {children}
            </div>
        </div>
    );
}