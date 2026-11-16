import "./globals.css";

export const metadata = {
    title: "Project Management",
    description: "Track project status, ownership, locations, and updates.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
