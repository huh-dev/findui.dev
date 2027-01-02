import { countFromPage } from '@/lib/count-from-page'
import { addVisit } from '@/lib/visits'

/** One more visit by a person. components/visits/CountVisit.tsx sends it. */
export const POST = (request: Request) => countFromPage(request, addVisit)
