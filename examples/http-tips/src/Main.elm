module Main exposing (main)

{-| 第13章: HTTPとJSONデコード。

  - リクエストはCmd(依頼書)。結果は `Result Http.Error a` のMsgで届く
  - レスポンスのJSONはDecoderで検証しながらElmの値に変換する
  - 「読込中/成功/失敗」はboolの組み合わせではなくカスタム型で表す

-}

import Browser
import Html exposing (Html, button, div, h1, li, p, text, ul)
import Html.Attributes exposing (class)
import Html.Events exposing (onClick)
import Http
import Json.Decode as Decode exposing (Decoder)



-- MODEL


type alias Tip =
    { topic : String
    , body : String
    }


{-| 通信の状態はカスタム型で。「読込中かつ失敗」のような
矛盾した状態がそもそも作れない。
-}
type Model
    = Loading
    | Loaded (List Tip)
    | Failed String


init : () -> ( Model, Cmd Msg )
init _ =
    ( Loading, fetchTips )


fetchTips : Cmd Msg
fetchTips =
    Http.get
        { url = "tips.json"
        , expect = Http.expectJson GotTips tipsDecoder
        }



-- DECODER


tipsDecoder : Decoder (List Tip)
tipsDecoder =
    Decode.field "tips" (Decode.list tipDecoder)


tipDecoder : Decoder Tip
tipDecoder =
    Decode.map2 Tip
        (Decode.field "topic" Decode.string)
        (Decode.field "body" Decode.string)



-- UPDATE


type Msg
    = GotTips (Result Http.Error (List Tip))
    | ReloadPressed


update : Msg -> Model -> ( Model, Cmd Msg )
update msg _ =
    case msg of
        GotTips (Ok tips) ->
            ( Loaded tips, Cmd.none )

        GotTips (Err error) ->
            ( Failed (describeError error), Cmd.none )

        ReloadPressed ->
            ( Loading, fetchTips )


describeError : Http.Error -> String
describeError error =
    case error of
        Http.BadUrl url ->
            "URLが不正です: " ++ url

        Http.Timeout ->
            "タイムアウトしました"

        Http.NetworkError ->
            "ネットワークに繋がりません(file:// で直接開いていませんか?)"

        Http.BadStatus status ->
            "サーバーエラー: " ++ String.fromInt status

        Http.BadBody message ->
            "JSONの形が想定と違います: " ++ message



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Elm豆知識(HTTPで取得)" ]
        , button [ class "btn", onClick ReloadPressed ] [ text "再読み込み" ]
        , viewBody model
        ]


viewBody : Model -> Html Msg
viewBody model =
    case model of
        Loading ->
            p [ class "muted" ] [ text "読み込み中…" ]

        Failed reason ->
            p [ class "error" ] [ text reason ]

        Loaded tips ->
            ul [ class "tips" ] (List.map viewTip tips)


viewTip : Tip -> Html Msg
viewTip tip =
    li [ class "tip" ]
        [ p [ class "tip__topic" ] [ text tip.topic ]
        , p [] [ text tip.body ]
        ]



-- MAIN


main : Program () Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }
