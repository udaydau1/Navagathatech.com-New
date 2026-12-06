import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Handshake, Users2 } from "lucide-react";

const divisions = [
	{
		title: "Software Development Services",
		description:
			"Build and modernize digital products and enterprise applications with engineering support matched to your requirements.",
		items: [
			"Custom web and mobile apps",
			"Java and .NET engineering",
			"SAP solutions",
			"IBM i / AS400 modernization",
			"Cloud, API, AI and data solutions",
		],
		href: "/software-development",
		icon: Code2,
	},
	{
		title: "IT Subcontracting & Technology Partnerships",
		description:
			"Extend delivery capacity through dependable project support, white-label development and ongoing engineering partnerships.",
		items: [
			"Confidential white-label delivery",
			"Project-based engineering",
			"Application maintenance",
			"QA and testing assignments",
			"Technical delivery partnerships",
		],
		href: "/it-subcontracting",
		icon: Handshake,
	},
	{
		title: "IT Resource Augmentation",
		description:
			"Add the skills and capacity your project needs through dedicated technical professionals and flexible team models.",
		items: [
			"Java and .NET developers",
			"IBM i / AS400 specialists",
			"SAP consultants",
			"Frontend and backend engineers",
			"QA, project leads and managers",
		],
		href: "/hire-dedicated-developers",
		icon: Users2,
	},
];

export function BusinessDivisions() {
	return (
		<section
			className="py-6 md:py-8 bg-background-alt"
			aria-labelledby="business-divisions-title"
		>
			<div className="container mx-auto px-6">
				<div className="max-w-3xl mb-8">
					<p className="text-secondary-ink font-bold tracking-widest uppercase mb-2">
						How We Work
					</p>
					<h2
						id="business-divisions-title"
						className="text-3xl md:text-5xl font-bold text-primary mb-4"
					>
						One technology partner. Flexible ways to deliver.
					</h2>
					<p className="text-lg text-foreground-muted">
						Choose the delivery model that fits your goals, from a complete
						software project to a trusted partner for your next engagement.
					</p>
				</div>
				<div className="grid lg:grid-cols-3 gap-6">
					{divisions.map(
						({ title, description, items, href, icon: Icon }) => (
							<article
								key={title}
								className="rounded-2xl bg-white border border-gray-100 p-5 md:p-6 shadow-sm flex flex-col"
							>
								<span className="w-11 h-11 rounded-xl bg-secondary/15 text-primary grid place-items-center mb-4">
									<Icon size={24} />
								</span>
								<h3 className="text-xl md:text-2xl font-bold text-primary mb-2">
									{title}
								</h3>
								<p className="text-foreground-muted leading-relaxed mb-4">
									{description}
								</p>
								<ul className="space-y-2 text-sm text-foreground-muted mb-5">
									{items.map((item) => (
										<li
											key={item}
											className="flex gap-3"
										>
											<CheckCircle2
												size={17}
												className="text-secondary shrink-0 mt-0.5"
											/>
											{item}
										</li>
									))}
								</ul>
								<Link
									href={href}
									className="mt-auto inline-flex items-center gap-2 px-4 py-2.5 bg-white text-primary border border-gray-200 rounded-full font-bold text-sm hover:border-secondary"
								>
									Explore this service{" "}
									<ArrowRight size={17} />
								</Link>
							</article>
						)
					)}
				</div>
			</div>
		</section>
	);
}
