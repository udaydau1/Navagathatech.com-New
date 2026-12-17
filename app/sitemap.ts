import { MetadataRoute } from 'next'
import { getCaseStudies } from '@/lib/case-studies'
import { getJobs } from '@/lib/jobs'
import { getServices } from '@/lib/services'
import { solutionPages } from '@/lib/solutions'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.navagathatech.com'
    // Fetch dynamic data
    const caseStudies = await getCaseStudies()
    const jobs = await getJobs()
    const services = getServices()

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/contact`,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/careers`,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/services`,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/privacy-policy`,
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/terms-of-use`,
            changeFrequency: 'yearly',
            priority: 0.3,
        }
    ]

    const caseStudyRoutes: MetadataRoute.Sitemap = caseStudies.map(study => ({
        url: `${baseUrl}/case-studies/${study.slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
    }))

    const careerRoutes: MetadataRoute.Sitemap = jobs.map(job => ({
        url: `${baseUrl}/careers/${job.slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
    }))

    const serviceRoutes: MetadataRoute.Sitemap = services.map(service => ({
        url: `${baseUrl}/services/${service.slug}`,
        changeFrequency: 'monthly',
        priority: 0.8,
    }))

    const prioritySolutionPages = solutionPages.filter(page =>
        ['software-development', 'it-subcontracting', 'hire-dedicated-developers', 'as400-ibmi-expertise'].includes(page.slug)
    )
    const solutionRoutes: MetadataRoute.Sitemap = prioritySolutionPages.map(page => ({
        url: `${baseUrl}/${page.slug}`,
        changeFrequency: 'monthly',
        priority: page.slug === 'it-subcontracting' ? 0.9 : 0.85,
    }))

    return [...staticRoutes, ...caseStudyRoutes, ...careerRoutes, ...serviceRoutes, ...solutionRoutes]
}
