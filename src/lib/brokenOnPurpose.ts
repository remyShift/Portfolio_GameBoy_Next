export const count: number = 'not a number'

export function notify(order: string, urgent: boolean) {
      return urgent ? order : ""
}
