import "./globals.css";

export const metadata = {
    title: "Network Project Management",
    description: "Track network project status, ownership, locations, and updates.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
