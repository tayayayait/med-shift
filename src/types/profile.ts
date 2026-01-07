export interface DoctorProfile {
    id: string
    name: string
    email: string
    phone: string
    specialty: string
    specialties: string[] // Multiple specialties
    regions: string[] // Preferred regions
    minPay: number // Minimum desired pay per day
    bio?: string
}
