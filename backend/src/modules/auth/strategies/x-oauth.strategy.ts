import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-oauth2";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

@Injectable()
export class XOAuthStrategy extends PassportStrategy(Strategy, "x-oauth2") {
  constructor(config: ConfigService) {
    super({
      authorizationURL: "https://twitter.com/i/oauth2/authorize",
      tokenURL: "https://api.twitter.com/2/oauth2/token",
      clientID: config.get("X_CLIENT_ID") ?? "",
      clientSecret: config.get("X_CLIENT_SECRET") ?? "",
      callbackURL: config.get("X_CALLBACK_URL") ?? "",
      scope: ["tweet.read", "tweet.write", "users.read", "offline.access"],
      pkce: true,
      state: true,
    });
  }

  async validate(accessToken: string, refreshToken: string) {
    const { data } = await axios.get("https://api.twitter.com/2/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { "user.fields": "profile_image_url,name,username" },
    });

    return {
      xUserId: data.data.id,
      xUsername: data.data.username,
      xName: data.data.name,
      xAvatarUrl: data.data.profile_image_url,
      accessToken,
      refreshToken,
      scope: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    };
  }
}
