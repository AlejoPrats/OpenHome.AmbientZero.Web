export interface JwtPayload {
  userId: string;
  userName: string;
  nbf: number;
  exp: number;
}
